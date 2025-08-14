package training.iqgateway.repositories;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import training.iqgateway.entities.PurchaseOrderEO;

import java.util.List;

@Repository
public interface PurchaseOrderRepository extends MongoRepository<PurchaseOrderEO, String> {
    // Find purchase orders by retailer ID
    List<PurchaseOrderEO> findByRetailerId(String retailerId);

    // Find purchase orders by status
    List<PurchaseOrderEO> findByStatus(String status);

    // Find purchase orders by retailer ID and status
    List<PurchaseOrderEO> findByRetailerIdAndStatus(String retailerId, String status);
}