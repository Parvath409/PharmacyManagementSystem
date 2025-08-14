package training.iqgateway.servicesImpl;

import training.iqgateway.entities.PatientsEO;
import training.iqgateway.repositories.PatientRepository;
import training.iqgateway.services.PatientService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class PatientServiceImpl implements PatientService {

    private final PatientRepository patientRepository;

    @Autowired
    public PatientServiceImpl(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Override
    public PatientsEO createPatient(PatientsEO patient) {
        // Validate email uniqueness
        if (patientRepository.existsByEmail(patient.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        // Generate a unique MongoDB _id if not provided
        if (patient.get_id() == null || patient.get_id().isEmpty()) {
            patient.set_id(UUID.randomUUID().toString());
        }

        return patientRepository.save(patient);
    }

    @Override
    public PatientsEO updatePatient(String email, PatientsEO updatedPatient) {
        // Find existing patient
        PatientsEO existingPatient = patientRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Patient not found with email: " + email));

        // Update fields
        existingPatient.setFirst_name(updatedPatient.getFirst_name());
        existingPatient.setLast_name(updatedPatient.getLast_name());
        
        // Check if email is being changed
        if (!existingPatient.getEmail().equals(updatedPatient.getEmail())) {
            // Verify new email is not already in use
            if (patientRepository.existsByEmail(updatedPatient.getEmail())) {
                throw new RuntimeException("Email already in use");
            }
            existingPatient.setEmail(updatedPatient.getEmail());
        }

        // Update other fields
        existingPatient.setPhone_number(updatedPatient.getPhone_number());
        existingPatient.setGender(updatedPatient.getGender());
        existingPatient.setAddress(updatedPatient.getAddress());
        existingPatient.setDate_of_birth(updatedPatient.getDate_of_birth());

        return patientRepository.save(existingPatient);
    }

    @Override
    public void deletePatientById(String id) {
        // Find patient first to ensure it exists
        PatientsEO patient = patientRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Patient not found with ID: " + id));

        patientRepository.delete(patient);
    }

    @Override
    public Optional<PatientsEO> findByEmail(String email) {
        return patientRepository.findByEmail(email);
    }

    @Override
    public PatientsEO findById(String id) {
        return patientRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Patient not found with ID: " + id));
    }

    @Override
    public List<PatientsEO> getAllPatients() {
        return patientRepository.findAll();
    }

    @Override
    public boolean existsByEmail(String email) {
        return patientRepository.existsByEmail(email);
    }
}