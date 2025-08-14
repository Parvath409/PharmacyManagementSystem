package training.iqgateway.services;

import training.iqgateway.entities.PurchaseOrderEO;
import java.util.List;
import java.util.Optional;

public interface PurchaseOrderService {
    // Create a new purchase order
    PurchaseOrderEO create(PurchaseOrderEO purchaseOrder);

    // Get all purchase orders
    List<PurchaseOrderEO> getAll();

    // Get purchase order by ID
    Optional<PurchaseOrderEO> getById(String id);

    // Get purchase orders by retailer ID
    List<PurchaseOrderEO> getByRetailerId(String retailerId);

    // Get purchase orders by status
    List<PurchaseOrderEO> getByStatus(String status);

    // Update purchase order
    PurchaseOrderEO update(String id, PurchaseOrderEO purchaseOrderDetails);

    // Update purchase order status
    PurchaseOrderEO updateStatus(String id, String status);

    // Delete purchase order
    void delete(String id);
}