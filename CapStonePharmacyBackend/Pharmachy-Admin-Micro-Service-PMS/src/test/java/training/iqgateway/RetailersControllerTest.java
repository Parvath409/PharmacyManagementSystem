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

import training.iqgateway.controllers.RetailersController;
import training.iqgateway.entities.RetailersEO;
import training.iqgateway.services.RetailersService;

@WebMvcTest(RetailersController.class)
public class RetailersControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private RetailersService retailersService;

    // Helper method to create a sample Retailer
    private RetailersEO createSampleRetailer() {
        RetailersEO.Address address = new RetailersEO.Address(
            "123 Main St",
            "Anytown",
            "State",
            "12345",
            "Country"
        );

        return new RetailersEO(
            "retailer1",
            "Sample Retailer",
            "John Doe",
            "1234567890",
            "john.doe@example.com",
            address,
            true,
            LocalDateTime.now(),
            LocalDateTime.now()
        );
    }

    @Test
    public void testCreateRetailer() throws Exception {
        RetailersEO retailer = createSampleRetailer();
        Mockito.when(retailersService.create(Mockito.any(RetailersEO.class))).thenReturn(retailer);

        mockMvc.perform(post("/retailers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(retailer)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(retailer.getId())))
                .andExpect(jsonPath("$.name", is(retailer.getName())));
    }

    @Test
    public void testCreateRetailer_ValidationFailed() throws Exception {
        // Create an invalid retailer with missing required fields
        RetailersEO invalidRetailer = new RetailersEO(
            "retailer1",
            "",  // Empty name
            "",  // Empty contact person
            "",  // Empty phone number
            "invalid-email",  // Invalid email
            null,
            true,
            LocalDateTime.now(),
            LocalDateTime.now()
        );

        mockMvc.perform(post("/retailers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidRetailer)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testGetAllRetailers() throws Exception {
        RetailersEO retailer = createSampleRetailer();
        Mockito.when(retailersService.getAll()).thenReturn(Collections.singletonList(retailer));

        mockMvc.perform(get("/retailers")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(retailer.getId())))
                .andExpect(jsonPath("$[0].name", is(retailer.getName())));
    }

    @Test
    public void testGetRetailerById_Found() throws Exception {
        RetailersEO retailer = createSampleRetailer();
        Mockito.when(retailersService.getById("retailer1"))
               .thenReturn(Optional.of(retailer));

        mockMvc.perform(get("/retailers/retailer1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(retailer.getId())))
                .andExpect(jsonPath("$.name", is(retailer.getName())));
    }

    @Test
    public void testGetRetailerById_NotFound() throws Exception {
        Mockito.when(retailersService.getById("unknown"))
               .thenReturn(Optional.empty());

        mockMvc.perform(get("/retailers/unknown")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetRetailerByEmail_Found() throws Exception {
        RetailersEO retailer = createSampleRetailer();
        Mockito.when(retailersService.getByEmail("john.doe@example.com"))
               .thenReturn(Optional.of(retailer));

        mockMvc.perform(get("/retailers/email/john.doe@example.com")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is(retailer.getEmail())));
    }

    @Test
    public void testGetRetailerByEmail_NotFound() throws Exception {
        Mockito.when(retailersService.getByEmail("unknown@example.com"))
               .thenReturn(Optional.empty());

        mockMvc.perform(get("/retailers/email/unknown@example.com")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testUpdateRetailer() throws Exception {
        RetailersEO originalRetailer = createSampleRetailer();
        RetailersEO updatedRetailer = createSampleRetailer();
        updatedRetailer.setName("Updated Retailer");
        updatedRetailer.setContactPerson("Jane Doe");

        Mockito.when(retailersService.update(Mockito.eq("retailer1"), Mockito.any(RetailersEO.class)))
               .thenReturn(updatedRetailer);

        mockMvc.perform(put("/retailers/retailer1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedRetailer)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Updated Retailer")))
                .andExpect(jsonPath("$.contactPerson", is("Jane Doe")));
    }

    @Test
    public void testDisableRetailer() throws Exception {
        RetailersEO retailer = createSampleRetailer();
        retailer.setIsActive(false);

        Mockito.when(retailersService.disable("retailer1")).thenReturn(retailer);

        mockMvc.perform(patch("/retailers/retailer1/disable")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isActive", is(false)));
    }

    @Test
    public void testEnableRetailer() throws Exception {
        RetailersEO retailer = createSampleRetailer();
        retailer.setIsActive(true);

        Mockito.when(retailersService.enable("retailer1")).thenReturn(retailer);

        mockMvc.perform(patch("/retailers/retailer1/enable")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isActive", is(true)));
    }

    @Test
    public void testDeleteRetailer() throws Exception {
        Mockito.doNothing().when(retailersService).delete("retailer1");

        mockMvc.perform(delete("/retailers/retailer1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testSearchRetailersByName() throws Exception {
        RetailersEO retailer = createSampleRetailer();
        Mockito.when(retailersService.findByName("Sample Retailer"))
               .thenReturn(Collections.singletonList(retailer));

        mockMvc.perform(get("/retailers/search/name")
                .param("name", "Sample Retailer")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name", is("Sample Retailer")));
    }

    @Test
    public void testGetRetailersByCity() throws Exception {
        RetailersEO retailer = createSampleRetailer();
        Mockito.when(retailersService.findByCity("Anytown"))
               .thenReturn(Collections.singletonList(retailer));

        mockMvc.perform(get("/retailers/search/city")
                .param("city", "Anytown")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].address.city", is("Anytown")));
    }

    @Test
    public void testGetRetailersByState() throws Exception {
        RetailersEO retailer = createSampleRetailer();
        Mockito.when(retailersService.findByState("State"))
               .thenReturn(Collections.singletonList(retailer));

        mockMvc.perform(get("/retailers/search/state")
                .param("state", "State")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].address.state", is("State")));
    }

    @Test
    public void testGetActiveRetailers() throws Exception {
        RetailersEO retailer = createSampleRetailer();
        Mockito.when(retailersService.findActive())
               .thenReturn(Collections.singletonList(retailer));

        mockMvc.perform(get("/retailers/active")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].isActive", is(true)));
    }

    @Test
    public void testHandleRuntimeException() throws Exception {
        Mockito.when(retailersService.getById("error"))
               .thenThrow(new RuntimeException("Test error"));

        mockMvc.perform(get("/retailers/error")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }
}