package training.iqgateway;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.Date;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controllers.MedicineController;
import training.iqgateway.entities.MedicineEO;
import training.iqgateway.services.MedicineService;

@WebMvcTest(MedicineController.class)
public class MedicineControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private MedicineService medicineService;

    // Helper method to create a sample Medicine
    private MedicineEO createSampleMedicine() {
        MedicineEO.Medicine medicine = new MedicineEO.Medicine(
            "Paracetamol",
            "Pain relief medication",
            "Analgesic",
            "Generic Pharma",
            BigDecimal.valueOf(10.00),
            new Date(),
            "med_img.jpg",
            "base64encodedimage",
            "image/jpeg"
        );

        MedicineEO.Batch batch = new MedicineEO.Batch(
            "BATCH001",
            100,
            new Date(),
            new Date(),
            BigDecimal.valueOf(8.00),
            "ACTIVE"
        );

        return new MedicineEO(
            "med1",
            medicine,
            Collections.singletonList(batch),
            100,
            50,
            200,
            75,
            "IN_STOCK",
            new Date(),
            "medicine_image.jpg"
        );
    }

    @Test
    public void testGetAllMedicines() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        Mockito.when(medicineService.getAllMedicines()).thenReturn(Collections.singletonList(medicine));

        mockMvc.perform(get("/medicine/all")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(medicine.getId())));
    }

    @Test
    public void testGetMedicineById() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        Mockito.when(medicineService.getMedicineById("med1")).thenReturn(Optional.of(medicine));

        mockMvc.perform(get("/medicine/id/med1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(medicine.getId())));
    }

    @Test
    public void testGetMedicineByCategory() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        Mockito.when(medicineService.getMedicineByCategory("Analgesic")).thenReturn(Collections.singletonList(medicine));

        mockMvc.perform(get("/medicine/category/Analgesic")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].medicine.category", is("Analgesic")));
    }

    @Test
    public void testGetMedicineByStockStatus() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        Mockito.when(medicineService.getMedicineByStockStatus("IN_STOCK")).thenReturn(Collections.singletonList(medicine));

        mockMvc.perform(get("/medicine/stock-status/IN_STOCK")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].stockStatus", is("IN_STOCK")));
    }

    @Test
    public void testCreateMedicine() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        Mockito.when(medicineService.createMedicine(Mockito.any(MedicineEO.class))).thenReturn(medicine);

        mockMvc.perform(post("/medicine/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(medicine)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(medicine.getId())));
    }

    @Test
    public void testUpdateMedicine() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        medicine.getMedicine().setName("Updated Paracetamol");
        Mockito.when(medicineService.updateMedicine(Mockito.eq("med1"), Mockito.any(MedicineEO.class))).thenReturn(medicine);

        mockMvc.perform(put("/medicine/update/med1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(medicine)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.medicine.name", is("Updated Paracetamol")));
    }

    @Test
    public void testUpdateMedicineStock() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        medicine.setTotalStock(150);
        Mockito.when(medicineService.updateMedicineStock(Mockito.eq("med1"), Mockito.eq(150))).thenReturn(medicine);

        mockMvc.perform(put("/medicine/stock/med1")
                .param("newStock", "150")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStock", is(150)));
    }

    @Test
    public void testAddMedicineBatch() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        MedicineEO.Batch newBatch = new MedicineEO.Batch(
            "BATCH002",
            50,
            new Date(),
            new Date(),
            BigDecimal.valueOf(9.00),
            "ACTIVE"
        );
        
        Mockito.when(medicineService.addMedicineBatch(Mockito.eq("med1"), Mockito.any(MedicineEO.Batch.class))).thenReturn(medicine);

        mockMvc.perform(post("/medicine/batch/med1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newBatch)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(medicine.getId())));
    }

    @Test
    public void testGetLowStockMedicines() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        Mockito.when(medicineService.getLowStockMedicines(100)).thenReturn(Collections.singletonList(medicine));

        mockMvc.perform(get("/medicine/low-stock")
                .param("threshold", "100")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(medicine.getId())));
    }

    @Test
    public void testGetExpiredMedicines() throws Exception {
        MedicineEO medicine = createSampleMedicine();
        Mockito.when(medicineService.getExpiredMedicines()).thenReturn(Collections.singletonList(medicine));

        mockMvc.perform(get("/medicine/expired")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(medicine.getId())));
    }

    @Test
    public void testGetTotalMedicineCount() throws Exception {
        Mockito.when(medicineService.getTotalMedicineCount()).thenReturn(10L);

        mockMvc.perform(get("/medicine/count")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", is(10)));
    }

    @Test
    public void testDeleteMedicine() throws Exception {
        Mockito.doNothing().when(medicineService).deleteMedicineById("med1");

        mockMvc.perform(delete("/medicine/med1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }
}