package training.iqgateway.repositories;

import java.util.List;

import org.springframework.data.mongodb.repository.Query;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import training.iqgateway.entities.OrderEO;

@Repository
public interface OrderRepository extends MongoRepository<OrderEO, String> {
	// Find orders by user ID
	@Query("{\"ordered_by\": ?0}")
    List<OrderEO> findByOrderedBy(String userId);

    // Find orders by order status
    @Query("{'order_status': ?0}")
    List<OrderEO> findByOrderStatus(String orderStatus);

    // Find orders by payment status using @Query
    @Query("{'billing_details.payment_status': ?0}")
    List<OrderEO> findByPaymentStatus(String paymentStatus);

    // Find orders by approval status using @Query
    @Query("{'billing_details.approval_status': ?0}")
    List<OrderEO> findByApprovalStatus(String approvalStatus);

    // Count orders by user ID
    @Query("{'ordered_by': ?0}")
    long countByOrderedBy(String userId);
}