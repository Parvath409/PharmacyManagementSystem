package training.iqgateway.servicesImpl;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import training.iqgateway.entities.MedicineEO;
import training.iqgateway.repositories.MedicineRepository;
import training.iqgateway.services.MedicineService;

@Service
@Slf4j
public class MedicineServiceImpl implements MedicineService {

    @Autowired
    private MedicineRepository medicineRepository;

    @Override
    public MedicineEO createMedicine(@Valid MedicineEO medicine) {
        try {
            // Preprocessing
            preprocessMedicine(medicine);
            
            // Save and return
            return medicineRepository.save(medicine);
        } catch (Exception e) {
            log.error("Error creating medicine: {}", e.getMessage());
            throw new RuntimeException("Failed to create medicine", e);
        }
    }

    @Override
    public List<MedicineEO> getAllMedicines() {
        return medicineRepository.findAll();
    }

    @Override
    public Optional<MedicineEO> getMedicineById(String id) {
        return medicineRepository.findById(id);
    }


    @Override
    public List<MedicineEO> getMedicineByCategory(String category) {
        return medicineRepository.findByMedicine_Category(category);
    }

    @Override
    public List<MedicineEO> getMedicineByStockStatus(String status) {
        return medicineRepository.findByStockStatus(status);
    }

    @Override
    public MedicineEO updateMedicine(String id, @Valid MedicineEO medicineDetails) {
        return medicineRepository.findById(id)
                .map(existingMedicine -> {
                    // Update medicine details
                    updateMedicineFields(existingMedicine, medicineDetails);
                    
                    return medicineRepository.save(existingMedicine);
                })
                .orElseThrow(() -> new RuntimeException("Medicine not found with id: " + id));
    }

    @Override
    public MedicineEO updateMedicineStock(String id, Integer newStock) {
        return medicineRepository.findById(id)
                .map(medicine -> {
                    medicine.setTotalStock(newStock);
                    determineStockStatus(medicine);
                    medicine.setLastUpdated(new Date());
                    
                    return medicineRepository.save(medicine);
                })
                .orElseThrow(() -> new RuntimeException("Medicine not found with id: " + id));
    }

    @Override
    public MedicineEO addMedicineBatch(String id, MedicineEO.Batch batch) {
        return medicineRepository.findById(id)
                .map(medicine -> {
                    // Validate batch
                    validateBatch(batch);
                    
                    // Add batch
                    if (medicine.getBatches() == null) {
                        medicine.setBatches(new ArrayList<>());
                    }
                    medicine.getBatches().add(batch);
                    
                    // Update total stock
                    updateTotalStock(medicine);
                    
                    return medicineRepository.save(medicine);
                })
                .orElseThrow(() -> new RuntimeException("Medicine not found with id: " + id));
    }

   

    @Override
    public List<MedicineEO> getLowStockMedicines(Integer threshold) {
        return medicineRepository.findAll().stream()
                .filter(medicine -> medicine.getTotalStock() != null && 
                                    medicine.getTotalStock() <= threshold)
                .collect(Collectors.toList());
    }

    @Override
    public List<MedicineEO> getExpiredMedicines() {
        Date now = new Date();
        return medicineRepository.findAll().stream()
                .filter(medicine -> 
                    medicine.getBatches() != null && 
                    medicine.getBatches().stream()
                        .anyMatch(batch -> batch.getExpiryDate() != null && 
                                           batch.getExpiryDate().before(now)))
                .collect(Collectors.toList());
    }

    @Override
    public Long getTotalMedicineCount() {
        return medicineRepository.count();
    }

    // Helper Methods
    private void preprocessMedicine(MedicineEO medicine) {
        // Set last updated timestamp
        medicine.setLastUpdated(new Date());

        // Set default added date
        if (medicine.getMedicine().getAddedAt() == null) {
            medicine.getMedicine().setAddedAt(new Date());
        }

        // Determine stock status
        determineStockStatus(medicine);

        // Validate batches
        validateBatches(medicine);
    }

    private void determineStockStatus(MedicineEO medicine) {
        if (medicine.getTotalStock() == null) {
            medicine.setStockStatus("Unknown");
            return;
        }

        if (medicine.getMinimumStockLevel() != null && 
            medicine.getTotalStock() <= medicine.getMinimumStockLevel()) {
            medicine.setStockStatus("Low");
        } else if (medicine.getMaximumStockLevel() != null && 
                   medicine.getTotalStock() >= medicine.getMaximumStockLevel()) {
            medicine.setStockStatus("Excess");
        } else {
            medicine.setStockStatus("Adequate");
        }
    }

    private void validateBatches(MedicineEO medicine) {
        if (medicine.getBatches() != null) {
            medicine.getBatches().forEach(this::validateBatch);
            updateTotalStock(medicine);
        }
    }

    private void validateBatch(MedicineEO.Batch batch) {
        // Set default status if not provided
        if (batch.getStatus() == null) {
            batch.setStatus(determineBatchStatus(batch));
        }
    }

    private String determineBatchStatus(MedicineEO.Batch batch) {
        Date now = new Date();
        if (batch.getExpiryDate() != null && batch.getExpiryDate().before(now)) {
            return "Expired";
        }
        return "Active";
    }

    private void updateTotalStock(MedicineEO medicine) {
        if (medicine.getBatches() != null) {
            medicine.setTotalStock(
                medicine.getBatches().stream()
                    .filter(batch -> !"Expired".equals(batch.getStatus()))
                    .mapToInt(MedicineEO.Batch::getQuantity)
                    .sum()
            );
        } else {
            medicine.setTotalStock(0);
        }
    }

    private void updateMedicineFields(MedicineEO existingMedicine, MedicineEO updatedMedicine) {
        // Update medicine details
        if (updatedMedicine.getMedicine() != null) {
            MedicineEO.Medicine updatedDetails = updatedMedicine.getMedicine();
            
            // Selectively update non-null fields
            Optional.ofNullable(updatedDetails.getName())
                .ifPresent(name -> existingMedicine.getMedicine().setName(name));
            Optional.ofNullable(updatedDetails.getDescription())
                .ifPresent(desc -> existingMedicine.getMedicine().setDescription(desc));
                
            // Fix image upload - add these lines
            Optional.ofNullable(updatedDetails.getImageData())
                .ifPresent(imageData -> existingMedicine.getMedicine().setImageData(imageData));
            Optional.ofNullable(updatedDetails.getImageType())
                .ifPresent(imageType -> existingMedicine.getMedicine().setImageType(imageType));
                
            // Other fields
            Optional.ofNullable(updatedDetails.getCategory())
                .ifPresent(category -> existingMedicine.getMedicine().setCategory(category));
            Optional.ofNullable(updatedDetails.getPrice())
                .ifPresent(price -> existingMedicine.getMedicine().setPrice(price));
            Optional.ofNullable(updatedDetails.getManufacturer())
                .ifPresent(manufacturer -> existingMedicine.getMedicine().setManufacturer(manufacturer));
            // Add any other fields that need updating
        }

        // Update batches
        Optional.ofNullable(updatedMedicine.getBatches())
            .ifPresent(batches -> {
                existingMedicine.setBatches(batches);
                validateBatches(existingMedicine);
            });

        // Update stock-related fields
        Optional.ofNullable(updatedMedicine.getTotalStock())
            .ifPresent(stock -> {
                existingMedicine.setTotalStock(stock);
                determineStockStatus(existingMedicine);
            });
            
        Optional.ofNullable(updatedMedicine.getMinimumStockLevel())
            .ifPresent(existingMedicine::setMinimumStockLevel);
            
        Optional.ofNullable(updatedMedicine.getMaximumStockLevel())
            .ifPresent(existingMedicine::setMaximumStockLevel);
        
        Optional.ofNullable(updatedMedicine.getImage())
        .ifPresent(existingMedicine::setImage);

        // Update timestamp
        existingMedicine.setLastUpdated(new Date());
    }
    
    
    
    @Override
    public void deleteMedicineById(String id) {
        // Check if medicine exists before deleting
        MedicineEO medicine = medicineRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Medicine not found with id: " + id));
        
        medicineRepository.delete(medicine);
    }
}