package training.iqgateway.controllers;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Arrays;
import java.util.List;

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
import org.springframework.web.client.RestTemplate;

import training.iqgateway.entities.MedicineEO;

@RestController
@RequestMapping("/medicines")
public class MedicineRestController {

    @Autowired
    private RestTemplate restTemplate;

    // Base URL for Medicines Micro Service
    private static final String MEDICINE_SERVICE_URL = "http://localhost:9090/Medicines-Micro-Service-PMS/medicine";

    // Fetch all medicines
    @GetMapping("/all")
    public ResponseEntity<List<MedicineEO>> getAllMedicines() {
        try {
            MedicineEO[] medicines = restTemplate.getForObject(
                new URI(MEDICINE_SERVICE_URL + "/all"), 
                MedicineEO[].class
            );
            
            if (medicines == null) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(Arrays.asList(medicines));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch medicine by ID
    @GetMapping("/id/{id}")
    public ResponseEntity<MedicineEO> getMedicineById(@PathVariable String id) {
        try {
            MedicineEO medicine = restTemplate.getForObject(
                new URI(MEDICINE_SERVICE_URL + "/id/" + id), 
                MedicineEO.class
            );
            
            return medicine != null 
                ? ResponseEntity.ok(medicine) 
                : ResponseEntity.notFound().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch medicines by name
    @GetMapping("/name/{name}")
    public ResponseEntity<List<MedicineEO>> getMedicineByName(@PathVariable String name) {
    	
        try {
            MedicineEO[] medicines = restTemplate.getForObject(
                new URI(MEDICINE_SERVICE_URL + "/name/" + name), 
                MedicineEO[].class
            );
            
            if (medicines == null) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(Arrays.asList(medicines));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch medicines by category
    @GetMapping("/category/{category}")
    public ResponseEntity<List<MedicineEO>> getMedicineByCategory(@PathVariable String category) {
        try {
            MedicineEO[] medicines = restTemplate.getForObject(
                new URI(MEDICINE_SERVICE_URL + "/category/" + category), 
                MedicineEO[].class
            );
            
            if (medicines == null) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(Arrays.asList(medicines));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch medicines by stock status
    @GetMapping("/stock-status/{status}")
    public ResponseEntity<List<MedicineEO>> getMedicineByStockStatus(@PathVariable String status) {
        try {
            MedicineEO[] medicines = restTemplate.getForObject(
                new URI(MEDICINE_SERVICE_URL + "/stock-status/" + status), 
                MedicineEO[].class
            );
            
            if (medicines == null) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(Arrays.asList(medicines));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Create a new medicine
    @PostMapping("/add")
    public ResponseEntity<MedicineEO> createMedicine(@RequestBody MedicineEO medicine) {
        try {
            MedicineEO createdMedicine = restTemplate.postForObject(
                new URI(MEDICINE_SERVICE_URL + "/add"), 
                medicine, 
                MedicineEO.class
            );
            
            return createdMedicine != null 
                ? ResponseEntity.ok(createdMedicine) 
                : ResponseEntity.badRequest().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Update an existing medicine
    @PutMapping("/update/{id}")
    public ResponseEntity<MedicineEO> updateMedicine(
        @PathVariable String id, 
        @RequestBody MedicineEO medicine
    ) {
    	
    	System.out.println("Updating medicine with ID: " + id);
    	System.out.println("Medicine details: " + medicine);
        try {
            restTemplate.put(
                new URI(MEDICINE_SERVICE_URL + "/update/" + id), 
                medicine
            );
            return ResponseEntity.ok(medicine);
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Update medicine stock
    @PutMapping("/stock/{id}")
    public ResponseEntity<MedicineEO> updateMedicineStock(
        @PathVariable String id, 
        @RequestParam Integer newStock
    ) {
        try {
            MedicineEO updatedMedicine = restTemplate.getForObject(
                new URI(MEDICINE_SERVICE_URL + "/stock/" + id + "?newStock=" + newStock), 
                MedicineEO.class
            );
            
            return updatedMedicine != null 
                ? ResponseEntity.ok(updatedMedicine) 
                : ResponseEntity.badRequest().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Get low stock medicines
    @GetMapping("/low-stock")
    public ResponseEntity<List<MedicineEO>> getLowStockMedicines(
        @RequestParam(defaultValue = "100") Integer threshold
    ) {
        try {
            MedicineEO[] lowStockMedicines = restTemplate.getForObject(
                new URI(MEDICINE_SERVICE_URL + "/low-stock?threshold=" + threshold), 
                MedicineEO[].class
            );
            
            if (lowStockMedicines == null) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(Arrays.asList(lowStockMedicines));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Get expired medicines
    @GetMapping("/expired")
    public ResponseEntity<List<MedicineEO>> getExpiredMedicines() {
        try {
            MedicineEO[] expiredMedicines = restTemplate.getForObject(
                new URI(MEDICINE_SERVICE_URL + "/expired"), 
                MedicineEO[].class
            );
            
            if (expiredMedicines == null) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(Arrays.asList(expiredMedicines));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Get total medicine count
    @GetMapping("/count")
    public ResponseEntity<Long> getTotalMedicineCount() {
        try {
            Long count = restTemplate.getForObject(
                new URI(MEDICINE_SERVICE_URL + "/count"), 
                Long.class
            );
            
            return count != null 
                ? ResponseEntity.ok(count) 
                : ResponseEntity.notFound().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    // Delete a medicine
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Void> deleteMedicine(@PathVariable String id) {
        try {
            restTemplate.delete(
                new URI(MEDICINE_SERVICE_URL + id)
            );
            return ResponseEntity.noContent().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
}