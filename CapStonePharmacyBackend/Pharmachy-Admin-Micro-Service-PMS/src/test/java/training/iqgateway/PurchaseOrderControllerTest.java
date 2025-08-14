package training.iqgateway;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controllers.PurchaseOrderController;
import training.iqgateway.entities.PurchaseOrderEO;
import training.iqgateway.services.PurchaseOrderService;

@WebMvcTest(PurchaseOrderController.class)
public class PurchaseOrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private PurchaseOrderService purchaseOrderService;

    // Helper method to create a sample Purchase Order
    private PurchaseOrderEO createSamplePurchaseOrder() {
        PurchaseOrderEO.PurchaseOrderItem item = new PurchaseOrderEO.PurchaseOrderItem(
            "medicine1", 
            10
        );

        return new PurchaseOrderEO(
            "po1",
            "retailer1",
            "raised",
            LocalDateTime.now(),
            LocalDateTime.now(),
            Collections.singletonList(item)
        );
    }

    @Test
    public void testCreatePurchaseOrder() throws Exception {
        PurchaseOrderEO purchaseOrder = createSamplePurchaseOrder();
        Mockito.when(purchaseOrderService.create(Mockito.any(PurchaseOrderEO.class))).thenReturn(purchaseOrder);

        mockMvc.perform(post("/purchase-orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(purchaseOrder)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(purchaseOrder.getId())))
                .andExpect(jsonPath("$.retailerId", is(purchaseOrder.getRetailerId())));
    }

    @Test
    public void testCreatePurchaseOrder_ValidationFailed() throws Exception {
        // Create an invalid purchase order with missing required fields
        PurchaseOrderEO invalidPurchaseOrder = new PurchaseOrderEO(
            "po1",
            "",  // Empty retailer ID
            "",  // Empty status
            LocalDateTime.now(),
            LocalDateTime.now(),
            Collections.emptyList()  // Empty items list
        );

        mockMvc.perform(post("/purchase-orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidPurchaseOrder)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testGetAllPurchaseOrders() throws Exception {
        PurchaseOrderEO purchaseOrder = createSamplePurchaseOrder();
        Mockito.when(purchaseOrderService.getAll()).thenReturn(Collections.singletonList(purchaseOrder));

        mockMvc.perform(get("/purchase-orders")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(purchaseOrder.getId())))
                .andExpect(jsonPath("$[0].retailerId", is(purchaseOrder.getRetailerId())));
    }

    @Test
    public void testGetPurchaseOrderById_Found() throws Exception {
        PurchaseOrderEO purchaseOrder = createSamplePurchaseOrder();
        Mockito.when(purchaseOrderService.getById("po1"))
               .thenReturn(Optional.of(purchaseOrder));

        mockMvc.perform(get("/purchase-orders/po1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(purchaseOrder.getId())))
                .andExpect(jsonPath("$.retailerId", is(purchaseOrder.getRetailerId())));
    }

    @Test
    public void testGetPurchaseOrderById_NotFound() throws Exception {
        Mockito.when(purchaseOrderService.getById("unknown"))
               .thenReturn(Optional.empty());

        mockMvc.perform(get("/purchase-orders/unknown")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetPurchaseOrdersByRetailerId() throws Exception {
        PurchaseOrderEO purchaseOrder = createSamplePurchaseOrder();
        Mockito.when(purchaseOrderService.getByRetailerId("retailer1"))
               .thenReturn(Collections.singletonList(purchaseOrder));

        mockMvc.perform(get("/purchase-orders/retailer/retailer1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].retailerId", is("retailer1")));
    }

    @Test
    public void testGetPurchaseOrdersByStatus() throws Exception {
        PurchaseOrderEO purchaseOrder = createSamplePurchaseOrder();
        Mockito.when(purchaseOrderService.getByStatus("raised"))
               .thenReturn(Collections.singletonList(purchaseOrder));

        mockMvc.perform(get("/purchase-orders/status/raised")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status", is("raised")));
    }

    @Test
    public void testUpdatePurchaseOrder() throws Exception {
        PurchaseOrderEO originalPurchaseOrder = createSamplePurchaseOrder();
        PurchaseOrderEO updatedPurchaseOrder = createSamplePurchaseOrder();
        updatedPurchaseOrder.setStatus("processed");

        Mockito.when(purchaseOrderService.update(Mockito.eq("po1"), Mockito.any(PurchaseOrderEO.class)))
               .thenReturn(updatedPurchaseOrder);

        mockMvc.perform(put("/purchase-orders/po1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedPurchaseOrder)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("processed")));
    }

    @Test
    public void testUpdatePurchaseOrderStatus() throws Exception {
        PurchaseOrderEO purchaseOrder = createSamplePurchaseOrder();
        purchaseOrder.setStatus("processed");

        Mockito.when(purchaseOrderService.updateStatus(Mockito.eq("po1"), Mockito.eq("processed")))
               .thenReturn(purchaseOrder);

        mockMvc.perform(patch("/purchase-orders/po1/status")
                .param("status", "processed")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("processed")));
    }

    @Test
    public void testDeletePurchaseOrder() throws Exception {
        Mockito.doNothing().when(purchaseOrderService).delete("po1");

        mockMvc.perform(delete("/purchase-orders/po1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }
}