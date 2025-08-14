package training.iqgateway;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.net.URI;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controllers.OrderRestController;
import training.iqgateway.entities.OrderEO;

@WebMvcTest(OrderRestController.class)
public class OrderRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private RestTemplate restTemplate;

    private OrderEO sampleOrder;

    @BeforeEach
    public void setup() {
        // Create a sample order
        sampleOrder = new OrderEO();
        sampleOrder.set_id("order123");
        sampleOrder.setOrdered_by("user123");
        sampleOrder.setOrder_date(Instant.now());
        sampleOrder.setOrder_status("PENDING");

        // Create order items
        List<OrderEO.OrderItem> orderItems = new ArrayList<>();
        OrderEO.OrderItem orderItem = new OrderEO.OrderItem(
            "med001", 
            2, 
            2, 
            BigDecimal.valueOf(10.00), 
            BigDecimal.valueOf(20.00), 
            BigDecimal.valueOf(20.00)
        );
        orderItems.add(orderItem);
        sampleOrder.setOrder_items(orderItems);

        // Create billing details
        OrderEO.BillingDetails billingDetails = new OrderEO.BillingDetails(
            BigDecimal.valueOf(20.00),
            BigDecimal.valueOf(20.00),
            Collections.emptyList(),
            BigDecimal.valueOf(20.00),
            createGstCalculation(),
            createFinalTotal(),
            "PENDING",
            "UNPAID",
            null
        );
        sampleOrder.setBilling_details(billingDetails);

        // Create order tracking
        List<OrderEO.OrderTracking.StageHistory> stageHistory = new ArrayList<>();
        OrderEO.OrderTracking.StageHistory stage = new OrderEO.OrderTracking.StageHistory(
            "CREATED", 
            Instant.now()
        );
        stageHistory.add(stage);
        OrderEO.OrderTracking orderTracking = new OrderEO.OrderTracking(stageHistory);
        sampleOrder.setOrder_tracking(orderTracking);
    }

    // Helper method to create GST Calculation
    private OrderEO.BillingDetails.GstCalculation createGstCalculation() {
        return new OrderEO.BillingDetails.GstCalculation(
            BigDecimal.valueOf(0.18),
            "GST",
            BigDecimal.valueOf(3.60),
            BigDecimal.valueOf(3.60),
            BigDecimal.valueOf(7.20)
        );
    }

    // Helper method to create Final Total
    private OrderEO.BillingDetails.FinalTotal createFinalTotal() {
        return new OrderEO.BillingDetails.FinalTotal(
            BigDecimal.valueOf(20.00),
            BigDecimal.valueOf(7.20),
            BigDecimal.valueOf(27.20)
        );
    }

    @Test
    public void testGetAllOrders_Success() throws Exception {
        OrderEO[] orders = {sampleOrder};

        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OrderEO[].class)
        )).thenReturn(orders);

        mockMvc.perform(get("/orders/all")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]._id").value("order123"))
                .andExpect(jsonPath("$[0].ordered_by").value("user123"));
    }

    @Test
    public void testGetAllOrders_NotFound() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OrderEO[].class)
        )).thenReturn(null);

        mockMvc.perform(get("/orders/all")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetOrderById_Success() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OrderEO.class)
        )).thenReturn(sampleOrder);

        mockMvc.perform(get("/orders/id/order123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id").value("order123"))
                .andExpect(jsonPath("$.ordered_by").value("user123"));
    }

    @Test
    public void testGetOrderById_NotFound() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OrderEO.class)
        )).thenReturn(null);

        mockMvc.perform(get("/orders/id/unknown")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetOrdersByUserId_Success() throws Exception {
        OrderEO[] orders = {sampleOrder};

        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OrderEO[].class)
        )).thenReturn(orders);

        mockMvc.perform(get("/orders/user/user123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]._id").value("order123"))
                .andExpect(jsonPath("$[0].ordered_by").value("user123"));
    }

    @Test
    public void testGetOrdersByStatus_Success() throws Exception {
        OrderEO[] orders = {sampleOrder};

        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OrderEO[].class)
        )).thenReturn(orders);

        mockMvc.perform(get("/orders/status/PENDING")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].order_status").value("PENDING"));
    }

    @Test
    public void testGetOrdersByPaymentStatus_Success() throws Exception {
        OrderEO[] orders = {sampleOrder};

        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OrderEO[].class)
        )).thenReturn(orders);

        mockMvc.perform(get("/orders/payment-status/UNPAID")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].billing_details.payment_status").value("UNPAID"));
    }

    @Test
    public void testGetOrdersByApprovalStatus_Success() throws Exception {
        OrderEO[] orders = {sampleOrder};

        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OrderEO[].class)
        )).thenReturn(orders);

        mockMvc.perform(get("/orders/approval-status/PENDING")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].billing_details.approval_status").value("PENDING"));
    }

    @Test
    public void testCreateOrder_Success() throws Exception {
        when(restTemplate.postForObject(
            any(URI.class), 
            any(OrderEO.class), 
            eq(OrderEO.class)
        )).thenReturn(sampleOrder);

        mockMvc.perform(post("/orders/create")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(sampleOrder)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id").value("order123"));
    }

    @Test
    public void testCreateOrder_BadRequest() throws Exception {
        when(restTemplate.postForObject(
            any(URI.class), 
            any(OrderEO.class), 
            eq(OrderEO.class)
        )).thenReturn(null);

        mockMvc.perform(post("/orders/create")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(sampleOrder)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testUpdateOrder_Success() throws Exception {
        mockMvc.perform(put("/orders/update/order123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(sampleOrder)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id").value("order123"));
    }

    @Test
    public void testGetOrderCountByUserId_Success() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(Long.class)
        )).thenReturn(5L);

        mockMvc.perform(get("/orders/count/user123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").value(5));
    }

    @Test
    public void testGetOrderCountByUserId_NotFound() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(Long.class)
        )).thenReturn(null);

        mockMvc.perform(get("/orders/count/user123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    // Additional validation tests can be added here
    @Test
    public void testCreateOrder_InvalidOrderItems() throws Exception {
        OrderEO invalidOrder = new OrderEO();
        invalidOrder.setOrder_items(Collections.emptyList()); // Empty order items

        mockMvc.perform(post("/orders/create")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidOrder)))
                .andExpect(status().isBadRequest());
    }
}