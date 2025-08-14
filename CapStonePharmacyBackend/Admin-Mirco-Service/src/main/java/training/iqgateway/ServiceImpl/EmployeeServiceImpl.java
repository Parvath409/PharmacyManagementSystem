package training.iqgateway.ServiceImpl;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import training.iqgateway.entities.EmployeesEO;
import training.iqgateway.repositories.EmployeeRepository;
import training.iqgateway.services.EmployeeService;

@Service
public class EmployeeServiceImpl implements EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Override
    public EmployeesEO createEmployee(EmployeesEO employee) {
        // Generate unique Employee ID if not provided
        if (employee.getEmployeeId() == null || employee.getEmployeeId().isEmpty()) {
            LocalDateTime now = LocalDateTime.now();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("ddMMyyyyHHmmss");
            employee.setEmployeeId("EMP" + now.format(formatter));
        }

        // Validate email uniqueness
        if (employeeRepository.findByEmail(employee.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        // Set unique ID if not exists
        if (employee.getId() == null || employee.getId().isEmpty()) {
            employee.setId(UUID.randomUUID().toString());
        }

        return employeeRepository.save(employee);
    }

    @Override
    public EmployeesEO updateEmployee(String employeeId, EmployeesEO updatedEmployee) {
        // Find existing employee
    	System.out.println("Updating employee with ID: " + employeeId);
    	System.out.println("Updated employee details: " + updatedEmployee);
        EmployeesEO existingEmployee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with ID: " + employeeId));

        // Update basic details
        existingEmployee.setFirstname(updatedEmployee.getFirstname());
        existingEmployee.setLastname(updatedEmployee.getLastname());

        // Update email if changed
        if (!existingEmployee.getEmail().equals(updatedEmployee.getEmail())) {
            // Check if new email is unique
            if (employeeRepository.findByEmail(updatedEmployee.getEmail()).isPresent()) {
                throw new RuntimeException("Email already in use");
            }
            existingEmployee.setEmail(updatedEmployee.getEmail());
        }

        // Update role if provided
        if (updatedEmployee.getRoleName() != null) {
            existingEmployee.setRoleName(updatedEmployee.getRoleName());
        }

        // Update password if provided
        if (updatedEmployee.getPassword() != null && !updatedEmployee.getPassword().isEmpty()) {
            existingEmployee.setPassword(updatedEmployee.getPassword());
        }

        return employeeRepository.save(existingEmployee);
    }

    @Override
    public void deleteById(String id) {
        // Optional: Check if employee exists before deleting
        if (employeeRepository.existsById(id)) {
        	employeeRepository.deleteById(id);
        } else {
            throw new RuntimeException("Employee not found with id: " + id);
        }
    }

    @Override
    public Optional<EmployeesEO> findByEmployeeId(String employeeId) {
        return employeeRepository.findByEmployeeId(employeeId);
    }

    @Override
    public Optional<EmployeesEO> findByEmail(String email) {
        return employeeRepository.findByEmail(email);
    }

    @Override
    public EmployeesEO findById(String id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found with ID: " + id));
    }

    @Override
    public List<EmployeesEO> getAllEmployees() {
        return employeeRepository.findAll();
    }
}