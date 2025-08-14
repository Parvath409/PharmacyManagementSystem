package training.iqgateway.services;

import training.iqgateway.entities.EmployeesEO;
import java.util.List;
import java.util.Optional;

public interface EmployeeService {
    
	 //Create a new employee
    EmployeesEO createEmployee(EmployeesEO employee);

    // Update an existing employee
    EmployeesEO updateEmployee(String employeeId, EmployeesEO employee);

    
    // Delete an employee 
    //void deleteEmployeebyId(String id);
    
    
    void deleteById(String id);
    
    
    // Find employee by ID
    Optional<EmployeesEO> findByEmployeeId(String employeeId);

    // Find employee by email
    Optional<EmployeesEO> findByEmail(String email);
    
    // Find employee by id
    EmployeesEO findById(String id);
    

    // Get all employees
    List<EmployeesEO> getAllEmployees();

   

    
}