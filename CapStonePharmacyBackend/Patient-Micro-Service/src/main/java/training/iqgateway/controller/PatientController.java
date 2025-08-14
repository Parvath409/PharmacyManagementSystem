package training.iqgateway.controller;


import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import training.iqgateway.entities.PatientsEO;
import training.iqgateway.services.PatientService;


@RestController
@RequestMapping("/patients")
public class PatientController {

	@Autowired
	private  PatientService patientService;
	
	
	// Fetch all patients
	@GetMapping
	public ResponseEntity<List<PatientsEO>> getAllPatients() {
		List<PatientsEO> patients = patientService.getAllPatients();
		return ResponseEntity.ok(patients);
	}
	
	// Update patient by email
	@PutMapping("/email/{email}")
	public ResponseEntity<PatientsEO> updatePatientByEmail(@PathVariable String email, @Valid @RequestBody PatientsEO patient) {
		if (!patientService.existsByEmail(email)) {
			return ResponseEntity.notFound().build(); // Not found if email does not exist
		}
		PatientsEO updatedPatient = patientService.updatePatient(email, patient);
		return ResponseEntity.ok(updatedPatient);
	}
	
	// Fetch patient by email
	@GetMapping("/email/{email}")
	public ResponseEntity<PatientsEO> getPatientByEmail(@PathVariable String email) {
		Optional<PatientsEO> patient = patientService.findByEmail(email);
		return patient.map(ResponseEntity::ok)
				.orElseGet(() -> ResponseEntity.notFound().build());
	}
	

		
	// Create a new patient
	@PostMapping
	public ResponseEntity<PatientsEO> createPatient(@Valid @RequestBody PatientsEO patient) {
		if (patientService.existsByEmail(patient.getEmail())) {
			return ResponseEntity.status(HttpStatus.CONFLICT).build(); // Conflict if email already exists
		}
		PatientsEO createdPatient = patientService.createPatient(patient);
		return ResponseEntity.status(HttpStatus.CREATED).body(createdPatient);
	}
	
	// Delete patient by ID
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<Void> deletePatientById(@PathVariable String id) {
		if (patientService.findById(id).getEmail().isEmpty()) {
			System.out.println("Patient with ID: " + id + " does not exist.");
			return ResponseEntity.notFound().build(); // Not found if ID does not exist
		}
		patientService.deletePatientById(id);
		return ResponseEntity.noContent().build(); 

	}
	
	@GetMapping("/{id}")
	public ResponseEntity<PatientsEO> getPatientById(@PathVariable String id) {
		PatientsEO patient = patientService.findById(id);
		return ResponseEntity.ok(patient);
	}
}
