package training.iqgateway.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.Arrays;
import java.util.List;
import training.iqgateway.entities.OrderEO;

@RestController
@RequestMapping("/orders")
public class OrderRestController {
    @Autowired
    private RestTemplate restTemplate;

    // Base URL for Orders Micro Service
    private static final String _ORDER_SERVICE_URL_ = "http://localhost:9090/Orders-Micro-Service-PMS/orders";

    // Fetch all orders
    @GetMapping("/all")
    public ResponseEntity<List<OrderEO>> getAllOrders() {
        try {
        	System.err.println("dwdd");
            OrderEO[] orders = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/all"),
                OrderEO[].class
            );
            if (orders == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(orders));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch order by ID
    @GetMapping("/id/{id}")
    public ResponseEntity<OrderEO> getOrderById(@PathVariable String id) {
        try {
            OrderEO order = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/id/" + id),
                OrderEO.class
            );
            return order != null
                ? ResponseEntity.ok(order)
                : ResponseEntity.notFound().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch orders by user ID
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<OrderEO>> getOrdersByUserId(@PathVariable String userId) {
        try {
            OrderEO[] orders = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/user/" + userId),
                OrderEO[].class
            );
            if (orders == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(orders));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch orders by order status
    @GetMapping("/status/{status}")
    public ResponseEntity<List<OrderEO>> getOrdersByStatus(@PathVariable String status) {
        try {
            OrderEO[] orders = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/status/" + status),
                OrderEO[].class
            );
            if (orders == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(orders));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch orders by payment status
    @GetMapping("/payment-status/{paymentStatus}")
    public ResponseEntity<List<OrderEO>> getOrdersByPaymentStatus(@PathVariable String paymentStatus) {
        try {
            OrderEO[] orders = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/payment-status/" + paymentStatus),
                OrderEO[].class
            );
            if (orders == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(orders));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch orders by approval status
    @GetMapping("/approval-status/{approvalStatus}")
    public ResponseEntity<List<OrderEO>> getOrdersByApprovalStatus(@PathVariable String approvalStatus) {
        try {
            OrderEO[] orders = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/approval-status/" + approvalStatus),
                OrderEO[].class
            );
            if (orders == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(orders));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Create a new order
    @PostMapping("/create")
    public ResponseEntity<OrderEO> createOrder(@RequestBody OrderEO order) {
        try {
        	System.err.println(order.getOrdered_by());
        	System.err.println(order);
            OrderEO createdOrder = restTemplate.postForObject(
                new URI(_ORDER_SERVICE_URL_ + "/create"),
                order,
                OrderEO.class
            );
            return createdOrder != null
                ? ResponseEntity.ok(createdOrder)
                : ResponseEntity.badRequest().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Update an existing order
    @PutMapping("/update/{id}")
    public ResponseEntity<OrderEO> updateOrder(
        @PathVariable String id,
        @RequestBody OrderEO order
    ) {
        try {
            restTemplate.put(
                new URI(_ORDER_SERVICE_URL_ + "/update/" + id),
                order
            );
            return ResponseEntity.ok(order);
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Count orders by user ID
    @GetMapping("/count/{userId}")
    public ResponseEntity<Long> getOrderCountByUserId(@PathVariable String userId) {
        try {
            Long count = restTemplate.getForObject(
                new URI(_ORDER_SERVICE_URL_ + "/count/" + userId),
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
}