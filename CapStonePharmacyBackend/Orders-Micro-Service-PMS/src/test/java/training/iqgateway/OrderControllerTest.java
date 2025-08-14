package training.iqgateway;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collections;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controller.OrderController;
import training.iqgateway.entities.OrderEO;
import training.iqgateway.services.OrderService;

@WebMvcTest(OrderController.class)
public class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private OrderService orderService;

    // Helper method to create a sample Order
    private OrderEO createSampleOrder() {
        return new OrderEO(
            "order001",
            "user001", 
            Instant.now(), 
            createSampleOrderItems(),
            createSamplePrescription(),
            createSampleBillingDetails(),
            "PENDING",
            createSampleOrderTracking()
        );
    }

    private List<OrderEO.OrderItem> createSampleOrderItems() {
        OrderEO.OrderItem item = new OrderEO.OrderItem(
            "medicine001", 
            2, 
            2, 
            BigDecimal.valueOf(10.00), 
            BigDecimal.valueOf(20.00), 
            BigDecimal.valueOf(20.00)
        );
        return Collections.singletonList(item);
    }

    private OrderEO.Prescription createSamplePrescription() {
        OrderEO.Prescription.Document doc = new OrderEO.Prescription.Document(
            "prescription.pdf", 
            "PDF", 
            1024L, 
            "base64encodeddata"
        );
        return new OrderEO.Prescription(doc);
    }

    private OrderEO.BillingDetails createSampleBillingDetails() {
        OrderEO.BillingDetails.GstCalculation gstCalc = new OrderEO.BillingDetails.GstCalculation(
            BigDecimal.valueOf(0.18), 
            "INCLUSIVE", 
            BigDecimal.valueOf(3.60), 
            BigDecimal.valueOf(3.60), 
            BigDecimal.valueOf(7.20)
        );

        OrderEO.BillingDetails.FinalTotal finalTotal = new OrderEO.BillingDetails.FinalTotal(
            BigDecimal.valueOf(20.00), 
            BigDecimal.valueOf(7.20), 
            BigDecimal.valueOf(27.20)
        );

        return new OrderEO.BillingDetails(
            BigDecimal.valueOf(20.00),
            BigDecimal.valueOf(20.00),
            createSampleAppliedOffers(),
            BigDecimal.valueOf(20.00),
            gstCalc,
            finalTotal,
            "APPROVED",
            "PENDING",
            null
        );
    }

    private List<OrderEO.BillingDetails.AppliedOffer> createSampleAppliedOffers() {
        OrderEO.BillingDetails.AppliedOffer offer = new OrderEO.BillingDetails.AppliedOffer(
            "offer001", 
            BigDecimal.valueOf(2.00), 
            "PERCENTAGE", 
            BigDecimal.valueOf(10.00)
        );
        return Collections.singletonList(offer);
    }

    private OrderEO.OrderTracking createSampleOrderTracking() {
        OrderEO.OrderTracking.StageHistory stage = new OrderEO.OrderTracking.StageHistory(
            "CREATED", 
            Instant.now()
        );
        return new OrderEO.OrderTracking(Collections.singletonList(stage));
    }

    @Test
    public void testGetAllOrders() throws Exception {
        OrderEO order = createSampleOrder();
        Mockito.when(orderService.getAllOrders()).thenReturn(Collections.singletonList(order));

        mockMvc.perform(get("/orders/all")
            .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0]._id", is(order.get_id())));
    }

    @Test
    public void testGetOrderById() throws Exception {
        OrderEO order = createSampleOrder();
        Mockito.when(orderService.getOrderById("order001")).thenReturn(order);

        mockMvc.perform(get("/orders/id/order001")
            .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$._id", is(order.get_id())));
    }

    @Test
    public void testGetOrdersByUserId() throws Exception {
        OrderEO order = createSampleOrder();
        Mockito.when(orderService.getOrdersByUserId("user001")).thenReturn(Collections.singletonList(order));

        mockMvc.perform(get("/orders/user/user001")
            .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].ordered_by", is(order.getOrdered_by())));
    }

    @Test
    public void testGetOrdersByStatus() throws Exception {
        OrderEO order = createSampleOrder();
        Mockito.when(orderService.getOrdersByStatus("PENDING")).thenReturn(Collections.singletonList(order));

        mockMvc.perform(get("/orders/status/PENDING")
            .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].order_status", is(order.getOrder_status())));
    }

    @Test
    public void testGetOrdersByPaymentStatus() throws Exception {
        OrderEO order = createSampleOrder();
        Mockito.when(orderService.getOrdersByPaymentStatus("PENDING")).thenReturn(Collections.singletonList(order));

        mockMvc.perform(get("/orders/payment-status/PENDING")
            .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].billing_details.payment_status", is("PENDING")));
    }

    @Test
    public void testGetOrdersByApprovalStatus() throws Exception {
        OrderEO order = createSampleOrder();
        Mockito.when(orderService.getOrdersByApprovalStatus("APPROVED")).thenReturn(Collections.singletonList(order));

        mockMvc.perform(get("/orders/approval-status/APPROVED")
            .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].billing_details.approval_status", is("APPROVED")));
    }

    @Test
    public void testCreateOrder() throws Exception {
        OrderEO order = createSampleOrder();
        Mockito.when(orderService.createOrder(Mockito.any(OrderEO.class))).thenReturn(order);

        mockMvc.perform(post("/orders/create")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(order)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$._id", is(order.get_id())));
    }

    @Test
    public void testUpdateOrder() throws Exception {
        OrderEO order = createSampleOrder();
        order.setOrder_status("COMPLETED");
        Mockito.when(orderService.updateOrder(Mockito.eq("order001"), Mockito.any(OrderEO.class))).thenReturn(order);

        mockMvc.perform(put("/orders/update/order001")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(order)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.order_status", is("COMPLETED")));
    }

    @Test
    public void testCountOrdersByUserId() throws Exception {
        Mockito.when(orderService.countOrdersByUserId("user001")).thenReturn(5L);

        mockMvc.perform(get("/orders/count/user001")
            .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", is(5)));
    }
}