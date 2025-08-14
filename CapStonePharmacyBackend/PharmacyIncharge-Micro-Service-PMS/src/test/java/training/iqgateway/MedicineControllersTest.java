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
import java.util.Collections;
import java.util.Date;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controllers.MedicineRestControllers;
import training.iqgateway.entities.MedicineEO;

@WebMvcTest(MedicineRestControllers.class)
public class MedicineControllersTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private RestTemplate restTemplate;

    // Helper method to create a sample Medicine
    private MedicineEO createSampleMedicine() {
        // Create Medicine details
        MedicineEO.Medicine medicineDetails = new MedicineEO.Medicine(
            "Paracetamol",
            "Pain relief medication",
            "Analgesic",
            "Generic Pharma",
            BigDecimal.valueOf(10.00),
            new Date(),
            "med_img.jpg"
        );

        // Create Batch
        MedicineEO.Batch batch = new MedicineEO.Batch(
            "BATCH001",
            100,
            new Date(),
            new Date(),
            BigDecimal.valueOf(8.00),
            "ACTIVE"
        );

        // Create MedicineEO
        MedicineEO medicine = new MedicineEO();
        medicine.setId("med1");
        medicine.setMedicine(medicineDetails);
        medicine.setBatches(Collections.singletonList(batch));
        medicine.setTotalStock(100);
        medicine.setMinimumStockLevel(50);
        medicine.setMaximumStockLevel(200);
        medicine.setReorderPoint(75);
        medicine.setStockStatus("IN_STOCK");
        medicine.setLastUpdated(new Date());
        medicine.setImage("medicine_image.jpg");

        return medicine;
    }

    @Test
    public void testGetAllMedicines() throws Exception {
        MedicineEO[] medicines = new MedicineEO[]{createSampleMedicine()};
        
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(MedicineEO[].class)
        )).thenReturn(medicines);

        mockMvc.perform(get("/medicines/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("med1"));
    }

    @Test
    public void testGetAllMedicines_NotFound() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(MedicineEO[].class)
        )).thenReturn(null);

        mockMvc.perform(get("/medicines/all"))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetMedicineById() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(MedicineEO.class)
        )).thenReturn(medicine);

        mockMvc.perform(get("/medicines/id/med1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("med1"));
    }

    @Test
    public void testGetMedicineById_NotFound() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(MedicineEO.class)
        )).thenReturn(null);

        mockMvc.perform(get("/medicines/id/unknown"))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetMedicineByCategory() throws Exception {
        MedicineEO[] medicines = new MedicineEO[]{createSampleMedicine()};
        
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(MedicineEO[].class)
        )).thenReturn(medicines);

        mockMvc.perform(get("/medicines/category/Analgesic"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].medicine.category").value("Analgesic"));
    }

    @Test
    public void testGetMedicineByCategory_NotFound() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(MedicineEO[].class)
        )).thenReturn(null);

        mockMvc.perform(get("/medicines/category/Unknown"))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetMedicineByStockStatus() throws Exception {
        MedicineEO[] medicines = new MedicineEO[]{createSampleMedicine()};
        
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(MedicineEO[].class)
        )).thenReturn(medicines);

        mockMvc.perform(get("/medicines/stock-status/IN_STOCK"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].stockStatus").value("IN_STOCK"));
    }

    @Test
    public void testGetMedicineByStockStatus_NotFound() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(MedicineEO[].class)
        )).thenReturn(null);

        mockMvc.perform(get("/medicines/stock-status/OUT_OF_STOCK"))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testCreateMedicine() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        
        when(restTemplate.postForObject(
            any(URI.class), 
            eq(medicine), 
            eq(MedicineEO.class)
        )).thenReturn(medicine);

        mockMvc.perform(post("/medicines/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(medicine)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("med1"));
    }

    @Test
    public void testCreateMedicine_BadRequest() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        
        when(restTemplate.postForObject(
            any(URI.class), 
            eq(medicine), 
            eq(MedicineEO.class)
        )).thenReturn(null);

        mockMvc.perform(post("/medicines/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(medicine)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testUpdateMedicine() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        medicine.getMedicine().setName("Updated Medicine");

        mockMvc.perform(put("/medicines/update/med1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(medicine)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.medicine.name").value("Updated Medicine"));
    }

//    @Test
//    public void testUpdateMedicineStock() throws Exception {
//        MedicineEO medicine = createSampleMedicine();
//        medicine.setTotalStock(150);
//
//        mockMvc.perform(put("/medicines/stock/med1")
//                .param("newStock", "150"))
//                .andExpect(status().isOk());
//    }
}