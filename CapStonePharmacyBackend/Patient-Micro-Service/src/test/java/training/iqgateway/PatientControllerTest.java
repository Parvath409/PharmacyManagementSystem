package training.iqgateway;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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

import training.iqgateway.controller.PatientController;
import training.iqgateway.entities.PatientsEO;
import training.iqgateway.services.PatientService;

@WebMvcTest(PatientController.class)
public class PatientControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private PatientService patientService;

    private PatientsEO createSamplePatient() {
        PatientsEO patient = new PatientsEO();
        patient.set_id("123");
        patient.setFirst_name("John");
        patient.setLast_name("Doe");
        patient.setEmail("john.doe@example.com");
        patient.setPhone_number("+919876543210");
        patient.setGender("Male");
        patient.setDate_of_birth(new Date());
        patient.setPassword("password123");
        
        PatientsEO.Address address = new PatientsEO.Address();
        address.setStreet("123 Main St");
        address.setCity("Anytown");
        address.setState("State");
        address.setPostal_code("123456");
        patient.setAddress(address);
        
        return patient;
    }

    @Test
    public void testGetAllPatients() throws Exception {
        PatientsEO patient = createSamplePatient();
        Mockito.when(patientService.getAllPatients()).thenReturn(Collections.singletonList(patient));

        mockMvc.perform(get("/patients")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email", is(patient.getEmail())));
    }

    @Test
    public void testGetPatientById() throws Exception {
        PatientsEO patient = createSamplePatient();
        Mockito.when(patientService.findById("123")).thenReturn(patient);

        mockMvc.perform(get("/patients/123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is(patient.getEmail())));
    }

    @Test
    public void testGetPatientByEmail() throws Exception {
        PatientsEO patient = createSamplePatient();
        Mockito.when(patientService.findByEmail("john.doe@example.com"))
               .thenReturn(Optional.of(patient));

        mockMvc.perform(get("/patients/email/john.doe@example.com")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is(patient.getEmail())));
    }

    @Test
    public void testCreatePatient() throws Exception {
        PatientsEO patient = createSamplePatient();
        Mockito.when(patientService.existsByEmail(patient.getEmail())).thenReturn(false);
        Mockito.when(patientService.createPatient(Mockito.any(PatientsEO.class))).thenReturn(patient);

        mockMvc.perform(post("/patients")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(patient)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email", is(patient.getEmail())));
    }

    @Test
    public void testCreatePatient_Conflict() throws Exception {
        PatientsEO patient = createSamplePatient();
        Mockito.when(patientService.existsByEmail(patient.getEmail())).thenReturn(true);

        mockMvc.perform(post("/patients")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(patient)))
                .andExpect(status().isConflict());
    }

    @Test
    public void testUpdatePatientByEmail() throws Exception {
        PatientsEO patient = createSamplePatient();
        patient.setFirst_name("Updated");
        
        Mockito.when(patientService.existsByEmail(patient.getEmail())).thenReturn(true);
        Mockito.when(patientService.updatePatient(Mockito.eq(patient.getEmail()), Mockito.any(PatientsEO.class)))
               .thenReturn(patient);

        mockMvc.perform(put("/patients/email/" + patient.getEmail())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(patient)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.first_name", is("Updated")));
    }

    @Test
    public void testDeletePatientById() throws Exception {
        PatientsEO patient = createSamplePatient();
        Mockito.when(patientService.findById("123")).thenReturn(patient);
        Mockito.doNothing().when(patientService).deletePatientById("123");

        mockMvc.perform(delete("/patients/delete/123"))
                .andExpect(status().isNoContent());
    }
}