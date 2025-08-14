package training.iqgateway.services;

import training.iqgateway.entities.PatientsEO;
import java.util.List;
import java.util.Optional;

public interface PatientService {
	
    // Create a new patient
    PatientsEO createPatient(PatientsEO patient);
    
    // Update an existing patient
    PatientsEO updatePatient(String email, PatientsEO patient);
    
    // Delete a patient by email
    void deletePatientById(String Id);
    
    // Find patient by email
    Optional<PatientsEO> findByEmail(String email);
    
    // Find patient by ID
    PatientsEO findById(String id);
    
    // Get all patients
    List<PatientsEO> getAllPatients();
    
    // Check if patient exists by email
    boolean existsByEmail(String email);
}