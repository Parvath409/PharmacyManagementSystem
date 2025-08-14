package training.iqgateway.servicesImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import training.iqgateway.entities.OrderEO;
import training.iqgateway.repositories.OrderRepository;
import training.iqgateway.services.OrderService;

import java.time.Instant;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Override
    public OrderEO createOrder(OrderEO order) {
        // Set order date if not provided
        if (order.getOrder_date() == null) {
            order.setOrder_date(Instant.now());
        }

        // Set initial order status if not provided
        if (order.getOrder_status() == null) {
            order.setOrder_status("Processing");
        }

        return orderRepository.save(order);
    }

    @Override
    public List<OrderEO> getAllOrders() {
        return orderRepository.findAll();
    }

    @Override
    public OrderEO getOrderById(String id) {
        return orderRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
    }

    @Override
    public OrderEO updateOrder(String id, OrderEO updatedOrder) {
        OrderEO existingOrder = getOrderById(id);

        // Update relevant fields
        existingOrder.setOrder_items(updatedOrder.getOrder_items());
        existingOrder.setBilling_details(updatedOrder.getBilling_details());
        existingOrder.setOrder_status(updatedOrder.getOrder_status());

        return orderRepository.save(existingOrder);
    }

    @Override
    public void deleteOrder(String id) {
        // Check if order exists before deleting
        if (!orderRepository.existsById(id)) {
            throw new RuntimeException("Order not found with id: " + id);
        }
        orderRepository.deleteById(id);
    }

    @Override
    public List<OrderEO> getOrdersByUserId(String userId) {
        return orderRepository.findByOrderedBy(userId);
    }

    @Override
    public List<OrderEO> getOrdersByStatus(String orderStatus) {
        return orderRepository.findByOrderStatus(orderStatus);
    }

    @Override
    public List<OrderEO> getOrdersByPaymentStatus(String paymentStatus) {
        return orderRepository.findByPaymentStatus(paymentStatus);
    }

    @Override
    public List<OrderEO> getOrdersByApprovalStatus(String approvalStatus) {
        return orderRepository.findByApprovalStatus(approvalStatus);
    }

    @Override
    public long countOrdersByUserId(String userId) {
        return orderRepository.countByOrderedBy(userId);
    }
}