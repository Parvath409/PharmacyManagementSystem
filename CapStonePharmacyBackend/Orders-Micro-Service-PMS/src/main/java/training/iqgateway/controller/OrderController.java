package training.iqgateway.controller;

import java.util.List;
import org.apache.hc.core5.http.HttpStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import training.iqgateway.entities.OrderEO;
import training.iqgateway.services.OrderService;

@RestController
@RequestMapping("/orders")
public class OrderController {
    @Autowired
    private OrderService orderService;

    // Fetch all orders
    @GetMapping("/all")
    public ResponseEntity<List<OrderEO>> getAllOrders() {
        List<OrderEO> orders = orderService.getAllOrders();
        return ResponseEntity.ok(orders);
    }

    // Fetch order by ID
    @GetMapping("/id/{id}")
    public ResponseEntity<OrderEO> getOrderById(@PathVariable String id) {
        OrderEO order = orderService.getOrderById(id);
        return ResponseEntity.ok(order);
    }

    // Fetch orders by user ID
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<OrderEO>> getOrdersByUserId(@PathVariable String userId) {
        List<OrderEO> orders = orderService.getOrdersByUserId(userId);
        return ResponseEntity.ok(orders);
    }

    // Fetch orders by order status
    @GetMapping("/status/{status}")
    public ResponseEntity<List<OrderEO>> getOrdersByStatus(@PathVariable String status) {
        List<OrderEO> orders = orderService.getOrdersByStatus(status);
        return ResponseEntity.ok(orders);
    }

    // Fetch orders by payment status
    @GetMapping("/payment-status/{paymentStatus}")
    public ResponseEntity<List<OrderEO>> getOrdersByPaymentStatus(@PathVariable String paymentStatus) {
        List<OrderEO> orders = orderService.getOrdersByPaymentStatus(paymentStatus);
        return ResponseEntity.ok(orders);
    }

    // Fetch orders by approval status
    @GetMapping("/approval-status/{approvalStatus}")
    public ResponseEntity<List<OrderEO>> getOrdersByApprovalStatus(@PathVariable String approvalStatus) {
        List<OrderEO> orders = orderService.getOrdersByApprovalStatus(approvalStatus);
        return ResponseEntity.ok(orders);
    }

    // Create a new order
    @PostMapping("/create")
    public ResponseEntity<OrderEO> createOrder(@Valid @RequestBody OrderEO order) {
    	System.err.println(order);
        OrderEO createdOrder = orderService.createOrder(order);
        if (createdOrder == null) {
            return ResponseEntity.status(HttpStatus.SC_BAD_REQUEST).build();
        }
        return ResponseEntity.ok(createdOrder);
    }

    // Update an existing order
    @PutMapping("/update/{id}")
    public ResponseEntity<OrderEO> updateOrder(
            @PathVariable String id,
            @Valid @RequestBody OrderEO order) {
        OrderEO updatedOrder = orderService.updateOrder(id, order);
        return ResponseEntity.ok(updatedOrder);
    }

    // Count orders by user ID
    @GetMapping("/count/{userId}")
    public ResponseEntity<Long> countOrdersByUserId(@PathVariable String userId) {
        Long count = orderService.countOrdersByUserId(userId);
        return ResponseEntity.ok(count);
    }

 
}