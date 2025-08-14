package training.iqgateway.controllers;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import training.iqgateway.entities.PurchaseOrderEO;
import training.iqgateway.services.PurchaseOrderService;

import java.util.List;

@RestController
@RequestMapping("/purchase-orders")
public class PurchaseOrderController {
    @Autowired
    private PurchaseOrderService purchaseOrderService;

    // Create a new purchase order
    @PostMapping
    public ResponseEntity<PurchaseOrderEO> createPurchaseOrder(
            @Valid @RequestBody PurchaseOrderEO purchaseOrder
    ) {
        PurchaseOrderEO createdPurchaseOrder = purchaseOrderService.create(purchaseOrder);
        return new ResponseEntity<>(createdPurchaseOrder, HttpStatus.CREATED);
    }

    // Get all purchase orders
    @GetMapping
    public ResponseEntity<List<PurchaseOrderEO>> getAllPurchaseOrders() {
        List<PurchaseOrderEO> purchaseOrders = purchaseOrderService.getAll();
        return ResponseEntity.ok(purchaseOrders);
    }

    // Get purchase order by ID
    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrderEO> getPurchaseOrderById(@PathVariable String id) {
        return purchaseOrderService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Get purchase orders by retailer ID
    @GetMapping("/retailer/{retailerId}")
    public ResponseEntity<List<PurchaseOrderEO>> getPurchaseOrdersByRetailerId(
            @PathVariable String retailerId
    ) {
        List<PurchaseOrderEO> purchaseOrders = purchaseOrderService.getByRetailerId(retailerId);
        return ResponseEntity.ok(purchaseOrders);
    }

    // Get purchase orders by status
    @GetMapping("/status/{status}")
    public ResponseEntity<List<PurchaseOrderEO>> getPurchaseOrdersByStatus(
            @PathVariable String status
    ) {
        List<PurchaseOrderEO> purchaseOrders = purchaseOrderService.getByStatus(status);
        return ResponseEntity.ok(purchaseOrders);
    }

    // Update purchase order
    @PutMapping("/{id}")
    public ResponseEntity<PurchaseOrderEO> updatePurchaseOrder(
            @PathVariable String id,
            @Valid @RequestBody PurchaseOrderEO purchaseOrderDetails
    ) {
        PurchaseOrderEO updatedPurchaseOrder = purchaseOrderService.update(id, purchaseOrderDetails);
        return ResponseEntity.ok(updatedPurchaseOrder);
    }

    // Update purchase order status
    @PatchMapping("/{id}/status")
    public ResponseEntity<PurchaseOrderEO> updatePurchaseOrderStatus(
            @PathVariable String id,
            @RequestParam String status
    ) {
        PurchaseOrderEO updatedPurchaseOrder = purchaseOrderService.updateStatus(id, status);
        return ResponseEntity.ok(updatedPurchaseOrder);
    }

    // Delete purchase order
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePurchaseOrder(@PathVariable String id) {
        purchaseOrderService.delete(id);
        return ResponseEntity.noContent().build();
    }
}