package training.iqgateway.controllers;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import training.iqgateway.entities.RetailersEO;
import training.iqgateway.services.RetailersService;

import java.util.List;

@RestController
@RequestMapping("/retailers")
public class RetailersController {
    @Autowired
    private RetailersService retailersService;

    // Create a new retailer
    @PostMapping
    public ResponseEntity<RetailersEO> createRetailer(@Valid @RequestBody RetailersEO retailer) {
        RetailersEO createdRetailer = retailersService.create(retailer);
        return new ResponseEntity<>(createdRetailer, HttpStatus.CREATED);
    }

    // Get all retailers
    @GetMapping
    public ResponseEntity<List<RetailersEO>> getAllRetailers() {
        List<RetailersEO> retailers = retailersService.getAll();
        return ResponseEntity.ok(retailers);
    }

    // Get retailer by ID
    @GetMapping("/{id}")
    public ResponseEntity<RetailersEO> getRetailerById(@PathVariable String id) {
        return retailersService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Get retailer by email
    @GetMapping("/email/{email}")
    public ResponseEntity<RetailersEO> getRetailerByEmail(@PathVariable String email) {
        return retailersService.getByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Update retailer
    @PutMapping("/{id}")
    public ResponseEntity<RetailersEO> updateRetailer(
            @PathVariable String id, 
            @Valid @RequestBody RetailersEO retailerDetails
    ) {
        RetailersEO updatedRetailer = retailersService.update(id, retailerDetails);
        return ResponseEntity.ok(updatedRetailer);
    }

    // Disable retailer (soft delete)
    @PatchMapping("/{id}/disable")
    public ResponseEntity<RetailersEO> disableRetailer(@PathVariable String id) {
        RetailersEO disabledRetailer = retailersService.disable(id);
        return ResponseEntity.ok(disabledRetailer);
    }

    // Enable retailer
    @PatchMapping("/{id}/enable")
    public ResponseEntity<RetailersEO> enableRetailer(@PathVariable String id) {
        RetailersEO enabledRetailer = retailersService.enable(id);
        return ResponseEntity.ok(enabledRetailer);
    }

    // Delete retailer
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRetailer(@PathVariable String id) {
        retailersService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // Search retailers by name
    @GetMapping("/search/name")
    public ResponseEntity<List<RetailersEO>> searchRetailersByName(@RequestParam String name) {
        List<RetailersEO> retailers = retailersService.findByName(name);
        return ResponseEntity.ok(retailers);
    }

    // Get retailers by city
    @GetMapping("/search/city")
    public ResponseEntity<List<RetailersEO>> getRetailersByCity(@RequestParam String city) {
        List<RetailersEO> retailers = retailersService.findByCity(city);
        return ResponseEntity.ok(retailers);
    }

    // Get retailers by state
    @GetMapping("/search/state")
    public ResponseEntity<List<RetailersEO>> getRetailersByState(@RequestParam String state) {
        List<RetailersEO> retailers = retailersService.findByState(state);
        return ResponseEntity.ok(retailers);
    }

    // Get active retailers
    @GetMapping("/active")
    public ResponseEntity<List<RetailersEO>> getActiveRetailers() {
        List<RetailersEO> activeRetailers = retailersService.findActive();
        return ResponseEntity.ok(activeRetailers);
    }

    // Global Exception Handler (can be moved to a separate class)
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<String> handleRuntimeException(RuntimeException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ex.getMessage());
    }
}