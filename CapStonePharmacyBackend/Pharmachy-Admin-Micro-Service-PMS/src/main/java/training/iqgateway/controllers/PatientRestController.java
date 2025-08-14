package training.iqgateway.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.Arrays;
import java.util.List;


import training.iqgateway.entities.PatientsEO;

@RestController
@RequestMapping("/patients")
public class PatientRestController {
    @Autowired
    private RestTemplate restTemplate;

    // Base URL for Patient Micro Service
    private static final String PATIENT_SERVICE_URL = "http://localhost:9090/Patient-Micro-Service/patients";

    // Fetch all patients
    @GetMapping("/all")
    public ResponseEntity<List<PatientsEO>> getAllPatients() {
        try {
            PatientsEO[] patients = restTemplate.getForObject(
                new URI(PATIENT_SERVICE_URL),
                PatientsEO[].class
            );
            if (patients == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(patients));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch patient by email
    @GetMapping("/email/{email}")
    public ResponseEntity<PatientsEO> getPatientByEmail(@PathVariable String email) {
        try {
            PatientsEO patient = restTemplate.getForObject(
                new URI(PATIENT_SERVICE_URL + "/email/" + email),
                PatientsEO.class
            );
            return patient != null
                ? ResponseEntity.ok(patient)
                : ResponseEntity.notFound().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Fetch patient by ID
    @GetMapping("/id/{id}")
    public ResponseEntity<PatientsEO> getPatientById(@PathVariable String id) {
        try {
            PatientsEO patient = restTemplate.getForObject(
                new URI(PATIENT_SERVICE_URL + "/" + id),
                PatientsEO.class
            );
            return patient != null
                ? ResponseEntity.ok(patient)
                : ResponseEntity.notFound().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Create a new patient
    @PostMapping("/add")
    public ResponseEntity<PatientsEO> createPatient(@RequestBody PatientsEO patient) {
        try {
            PatientsEO createdPatient = restTemplate.postForObject(
                new URI(PATIENT_SERVICE_URL),
                patient,
                PatientsEO.class
            );
            return createdPatient != null
                ? ResponseEntity.ok(createdPatient)
                : ResponseEntity.badRequest().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Update patient by email
    @PutMapping("/update/email/{email}")
    public ResponseEntity<PatientsEO> updatePatientByEmail(
        @PathVariable String email,
        @RequestBody PatientsEO patient
    ) {
        try {
            restTemplate.put(
                new URI(PATIENT_SERVICE_URL + "/email/" + email),
                patient
            );
            return ResponseEntity.ok(patient);
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Delete patient by ID
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<PatientsEO> deletePatientById(@PathVariable String id) {
        try {
            restTemplate.delete(
                new URI(PATIENT_SERVICE_URL + "/delete/" + id)
            );
            return ResponseEntity.noContent().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
}