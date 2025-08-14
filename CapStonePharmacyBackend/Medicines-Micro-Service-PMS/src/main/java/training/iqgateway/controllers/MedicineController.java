package training.iqgateway.controllers;

import java.util.List;
import java.util.Optional;

import org.apache.hc.core5.http.HttpStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import training.iqgateway.entities.MedicineEO;
import training.iqgateway.services.MedicineService;

@RestController
@RequestMapping("medicine")
public class MedicineController {

    @Autowired
    private MedicineService medicineService;

    // Fetch all medicines
    @GetMapping("/all")
    public ResponseEntity<List<MedicineEO>> getAllMedicines() {
        List<MedicineEO> medicines = medicineService.getAllMedicines();
        return ResponseEntity.ok(medicines);
    }

    // Fetch medicine by ID
    @GetMapping("/id/{id}")
    public ResponseEntity<MedicineEO> getMedicineById(@PathVariable String id) {
        Optional<MedicineEO> medicine = medicineService.getMedicineById(id);
        return medicine.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }



    // Fetch medicines by category
    @GetMapping("/category/{category}")
    public ResponseEntity<List<MedicineEO>> getMedicineByCategory(@PathVariable String category) {
        List<MedicineEO> medicines = medicineService.getMedicineByCategory(category);
        return ResponseEntity.ok(medicines);
    }

    // Fetch medicines by stock status
    @GetMapping("/stock-status/{status}")
    public ResponseEntity<List<MedicineEO>> getMedicineByStockStatus(@PathVariable String status) {
        List<MedicineEO> medicines = medicineService.getMedicineByStockStatus(status);
        return ResponseEntity.ok(medicines);
    }

    // Create a new medicine
    @PostMapping("/add")
    public ResponseEntity<MedicineEO> createMedicine(@Valid @RequestBody MedicineEO medicine) {
        MedicineEO createdMedicine = medicineService.createMedicine(medicine);
        if (createdMedicine == null) {
            return ResponseEntity.status(HttpStatus.SC_BAD_REQUEST).build();
        }
        return ResponseEntity.ok(createdMedicine);
    }

    // Update an existing medicine
    @PutMapping("/update/{id}")
    public ResponseEntity<MedicineEO> updateMedicine(@Valid
            @PathVariable String id, 
             @RequestBody MedicineEO medicine) {
    	System.out.println("Updating medicine with ID: " + id);
    	System.out.println("Medicine details: " + medicine);
        MedicineEO updatedMedicine = medicineService.updateMedicine(id, medicine);
        return ResponseEntity.ok(updatedMedicine);
    }

    // Update medicine stock
    @PutMapping("/stock/{id}")
    public ResponseEntity<MedicineEO> updateMedicineStock(
            @PathVariable String id, 
            @RequestParam Integer newStock) {
        MedicineEO updatedMedicine = medicineService.updateMedicineStock(id, newStock);
        return ResponseEntity.ok(updatedMedicine);
    }

    // Add a new batch to a medicine
    @PostMapping("/batch/{id}")
    public ResponseEntity<MedicineEO> addMedicineBatch(
            @PathVariable String id, 
            @Valid @RequestBody MedicineEO.Batch batch) {
        MedicineEO updatedMedicine = medicineService.addMedicineBatch(id, batch);
        return ResponseEntity.ok(updatedMedicine);
    }


    // Get low stock medicines
    @GetMapping("/low-stock")
    public ResponseEntity<List<MedicineEO>> getLowStockMedicines(
            @RequestParam(defaultValue = "100") Integer threshold) {
        List<MedicineEO> lowStockMedicines = medicineService.getLowStockMedicines(threshold);
        return ResponseEntity.ok(lowStockMedicines);
    }

    // Get expired medicines
    @GetMapping("/expired")
    public ResponseEntity<List<MedicineEO>> getExpiredMedicines() {
        List<MedicineEO> expiredMedicines = medicineService.getExpiredMedicines();
        return ResponseEntity.ok(expiredMedicines);
    }

    // Get total medicine count
    @GetMapping("/count")
    public ResponseEntity<Long> getTotalMedicineCount() {
        Long count = medicineService.getTotalMedicineCount();
        return ResponseEntity.ok(count);
    }
    
    //DeleteMedicines
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMedicine(@PathVariable String id) {
        medicineService.deleteMedicineById(id);
        return ResponseEntity.noContent().build();
    }
}