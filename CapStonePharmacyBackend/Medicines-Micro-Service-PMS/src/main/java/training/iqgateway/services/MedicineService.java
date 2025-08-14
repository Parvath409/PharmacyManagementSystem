package training.iqgateway.services;

import java.util.List;
import java.util.Optional;

import jakarta.validation.Valid;
import training.iqgateway.entities.MedicineEO;

public interface MedicineService {
    // Create Operations
    MedicineEO createMedicine(@Valid MedicineEO medicine);
    
    // Read Operations
    List<MedicineEO> getAllMedicines();
    Optional<MedicineEO> getMedicineById(String id);
    List<MedicineEO> getMedicineByCategory(String category);
    List<MedicineEO> getMedicineByStockStatus(String status);
    
    // Update Operations
    MedicineEO updateMedicine(String id, @Valid MedicineEO medicineDetails);
    MedicineEO updateMedicineStock(String id, Integer newStock);
    MedicineEO addMedicineBatch(String id, MedicineEO.Batch batch);
    
    
    // Delete Operation
    void deleteMedicineById(String id);
   
    
    // Additional Business Logic
    List<MedicineEO> getLowStockMedicines(Integer threshold);
    List<MedicineEO> getExpiredMedicines();
    Long getTotalMedicineCount();
}