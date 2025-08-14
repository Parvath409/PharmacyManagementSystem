package training.iqgateway.services;

import training.iqgateway.entities.OrderEO;
import java.util.List;

public interface OrderService {
    // Create a new order
    OrderEO createOrder(OrderEO order);

    // Get all orders
    List<OrderEO> getAllOrders();

    // Get order by ID
    OrderEO getOrderById(String id);

    // Update order
    OrderEO updateOrder(String id, OrderEO order);

    // Delete order
    void deleteOrder(String id);

    // Find orders by user ID
    List<OrderEO> getOrdersByUserId(String userId);

    // Find orders by order status
    List<OrderEO> getOrdersByStatus(String orderStatus);

    // Find orders by payment status
    List<OrderEO> getOrdersByPaymentStatus(String paymentStatus);

    // Find orders by approval status
    List<OrderEO> getOrdersByApprovalStatus(String approvalStatus);

    // Count orders by user ID
    long countOrdersByUserId(String userId);
}