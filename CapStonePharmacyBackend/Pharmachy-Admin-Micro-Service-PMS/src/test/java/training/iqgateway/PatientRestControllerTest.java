package training.iqgateway;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.net.URI;
import java.util.Date;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controllers.PatientRestController;
import training.iqgateway.entities.PatientsEO;

@WebMvcTest(PatientRestController.class)
public class PatientRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private RestTemplate restTemplate;

    private PatientsEO samplePatient;

    @BeforeEach
    public void setup() {
        // Create a sample patient
        samplePatient = new PatientsEO();
        samplePatient.set_id("patient123");
        samplePatient.setFirst_name("John");
        samplePatient.setLast_name("Doe");
        samplePatient.setEmail("john.doe@example.com");
        samplePatient.setPhone_number("+919876543210");
        samplePatient.setGender("Male");
        samplePatient.setDate_of_birth(new Date());
        samplePatient.setPassword("password123");

        // Create address
        PatientsEO.Address address = new PatientsEO.Address();
        address.setStreet("123 Main St");
        address.setCity("Anytown");
        address.setState("State");
        address.setPostal_code("123456");
        samplePatient.setAddress(address);
    }

    @Test
    public void testGetAllPatients_Success() throws Exception {
        // Create an array of patients
        PatientsEO[] patients = {samplePatient};

        // Mock the getForObject method to return the patients
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(PatientsEO[].class)
        )).thenReturn(patients);

        // Perform the GET request
        mockMvc.perform(get("/patients/all")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]._id").value("patient123"))
                .andExpect(jsonPath("$[0].first_name").value("John"));
    }

    @Test
    public void testGetAllPatients_NotFound() throws Exception {
        // Mock the getForObject method to return null
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(PatientsEO[].class)
        )).thenReturn(null);

        // Perform the GET request
        mockMvc.perform(get("/patients/all")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetPatientByEmail_Success() throws Exception {
        // Mock the getForObject method to return the patient
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(PatientsEO.class)
        )).thenReturn(samplePatient);

        // Perform the GET request
        mockMvc.perform(get("/patients/email/john.doe@example.com")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id").value("patient123"))
                .andExpect(jsonPath("$.email").value("john.doe@example.com"));
    }

    @Test
    public void testGetPatientByEmail_NotFound() throws Exception {
        // Mock the getForObject method to return null
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(PatientsEO.class)
        )).thenReturn(null);

        // Perform the GET request
        mockMvc.perform(get("/patients/email/unknown@example.com")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetPatientById_Success() throws Exception {
        // Mock the getForObject method to return the patient
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(PatientsEO.class)
        )).thenReturn(samplePatient);

        // Perform the GET request
        mockMvc.perform(get("/patients/id/patient123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id").value("patient123"))
                .andExpect(jsonPath("$.first_name").value("John"));
    }

    @Test
    public void testGetPatientById_NotFound() throws Exception {
        // Mock the getForObject method to return null
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(PatientsEO.class)
        )).thenReturn(null);

        // Perform the GET request
        mockMvc.perform(get("/patients/id/unknown")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testCreatePatient_Success() throws Exception {
        // Mock the postForObject method to return the created patient
        when(restTemplate.postForObject(
            any(URI.class), 
            any(PatientsEO.class), 
            eq(PatientsEO.class)
        )).thenReturn(samplePatient);

        // Perform the POST request
        mockMvc.perform(post("/patients/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(samplePatient)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id").value("patient123"))
                .andExpect(jsonPath("$.first_name").value("John"));
    }

    @Test
    public void testCreatePatient_BadRequest() throws Exception {
        // Mock the postForObject method to return null
        when(restTemplate.postForObject(
            any(URI.class), 
            any(PatientsEO.class), 
            eq(PatientsEO.class)
        )).thenReturn(null);

        // Perform the POST request
        mockMvc.perform(post("/patients/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(samplePatient)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testUpdatePatientByEmail_Success() throws Exception {
        // Create an updated patient
        PatientsEO updatedPatient = new PatientsEO();
        updatedPatient.set_id("patient123");
        updatedPatient.setFirst_name("Updated");
        updatedPatient.setEmail("john.doe@example.com");

        // Perform the PUT request
        mockMvc.perform(put("/patients/update/email/john.doe@example.com")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedPatient)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.first_name").value("Updated"));
    }

    @Test
    public void testDeletePatientById_Success() throws Exception {
        // Perform the DELETE request
        mockMvc.perform(delete("/patients/delete/patient123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }

    // Validation Tests
    @Test
    public void testCreatePatient_InvalidEmail() throws Exception {
        // Create a patient with an invalid email
        PatientsEO invalidPatient = new PatientsEO();
        invalidPatient.setEmail("invalid-email");
        invalidPatient.setFirst_name("John");
        invalidPatient.setLast_name("Doe");
        invalidPatient.setPassword("password123");

        // Perform the POST request
        mockMvc.perform(post("/patients/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidPatient)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testCreatePatient_InvalidPhoneNumber() throws Exception {
        // Create a patient with an invalid phone number
        PatientsEO invalidPatient = new PatientsEO();
        invalidPatient.setEmail("john.doe@example.com");
        invalidPatient.setFirst_name("John");
        invalidPatient.setLast_name("Doe");
        invalidPatient.setPhone_number("1234567890"); // Invalid format
        invalidPatient.setPassword("password123");

        // Perform the POST request
        mockMvc.perform(post("/patients/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidPatient)))
                .andExpect(status().isBadRequest());
    }
}