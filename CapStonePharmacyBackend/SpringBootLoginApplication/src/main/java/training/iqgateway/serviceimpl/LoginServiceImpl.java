package training.iqgateway.serviceimpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import training.iqgateway.entities.Employee;
import training.iqgateway.entities.LoginRequest;
import training.iqgateway.entities.LoginResponse;
import training.iqgateway.entities.Patients;
import training.iqgateway.repository.EmployeeRepository;
import training.iqgateway.repository.PatientRepository;
import training.iqgateway.service.LoginService;



@Service
public class LoginServiceImpl implements LoginService {
    private final EmployeeRepository employeeRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public LoginServiceImpl(
        EmployeeRepository employeeRepository,
        PatientRepository patientRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.employeeRepository = employeeRepository;
        this.patientRepository = patientRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public LoginResponse login(LoginRequest loginRequest) throws Exception {
        // Employee login flow via employeeId
        if (loginRequest.getEmployeeId() != null && !loginRequest.getEmployeeId().isEmpty()) {
            Employee employee = employeeRepository.findByEmployeeId(loginRequest.getEmployeeId());
            if (employee == null) {
                throw new Exception("Employee not found");
            }
            
            // Use enhanced password match method supporting both encoded and plain passwords
            if (!matchesPassword(loginRequest.getPassword(), employee.getPassword())) {
                throw new Exception("Invalid password");
            }
            
            // Optionally upgrade legacy passwords after successful plain password match
            upgradePasswordIfNecessary(employee, loginRequest.getPassword());
            employeeRepository.save(employee);
            
            // Normalize role name
            String normalizedRoleName = normalizeRoleName(employee.getRoleName());
            return new LoginResponse(
                employee.getEmployeeId(),
                employee.getFirstname(),
                employee.getLastname(),
                normalizedRoleName,
                employee.getEmail()
            );
        }
        // Patient login flow via email
        else if (loginRequest.getEmail() != null && !loginRequest.getEmail().isEmpty()) {
            Patients patient = patientRepository.findByEmail(loginRequest.getEmail());
            if (patient == null) {
                throw new Exception("Patient not found");
            }
            
            // Use enhanced password match method
            if (!matchesPassword(loginRequest.getPassword(), patient.getPassword())) {
                throw new Exception("Invalid password");
            }
            
            // Optionally upgrade legacy password
            upgradePasswordIfNecessary(patient, loginRequest.getPassword());
            patientRepository.save(patient);
            
            return new LoginResponse(
                patient.getId(),
                patient.getFirstName(),
                patient.getLastName(),
                "Customer",
                patient.getEmail()
            );
        } else {
            throw new Exception("Please provide either Employee ID or Email for login");
        }
    }

    // Helper method to check both encoded and plain passwords
    private boolean matchesPassword(String rawPassword, String storedPassword) {
        if (storedPassword == null || rawPassword == null) {
            return false;
        }
        try {
            if (passwordEncoder.matches(rawPassword, storedPassword)) {
                return true;
            }
        } catch (Exception ex) {
            // Ignore and fallback to plain text matching
        }
        return storedPassword.equals(rawPassword);
    }

    // Helper method to detect bcrypt hash (optional, for upgrade logic)
    private boolean isBCryptHash(String hash) {
        return hash != null && (hash.startsWith("$2a$") || hash.startsWith("$2b$") || hash.startsWith("$2y$"));
    }

    // Upgrade plain text passwords to encoded after successful login
    private void upgradePasswordIfNecessary(Object user, String rawPassword) {
        // Cast user to correct type, check stored password
        if (user instanceof Employee) {
            Employee employee = (Employee) user;
            String storedPassword = employee.getPassword();
            if (storedPassword != null && !isBCryptHash(storedPassword) && storedPassword.equals(rawPassword)) {
                String encoded = passwordEncoder.encode(rawPassword);
                employee.setPassword(encoded);
            }
        } else if (user instanceof Patients) {
            Patients patient = (Patients) user;
            String storedPassword = patient.getPassword();
            if (storedPassword != null && !isBCryptHash(storedPassword) && storedPassword.equals(rawPassword)) {
                String encoded = passwordEncoder.encode(rawPassword);
                patient.setPassword(encoded);
            }
        }
    }


    // ... rest of the code remains
    private String normalizeRoleName(String roleName) {
        if (roleName == null) return "";
        
        String normalized = roleName.trim();
        
        switch (normalized.toLowerCase()) {
            case "pharmacy admin":
            case "pharmacyadmin":
                return "Pharmacy Admin";
            case "system admin":
            case "systemadmin":
                return "System Admin";
            case "pharmacy incharge":
            case "pharmacyincharge":
                return "Pharmacy Incharge";
            default:
                return roleName;
        }
    }
}

