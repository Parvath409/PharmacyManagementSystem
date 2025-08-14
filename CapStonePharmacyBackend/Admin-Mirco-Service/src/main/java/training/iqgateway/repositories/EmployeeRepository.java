package training.iqgateway.repositories;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import training.iqgateway.entities.EmployeesEO;


import java.util.Optional;

@Repository
public interface EmployeeRepository extends MongoRepository<EmployeesEO, String> {
    // Find employee by employee ID
    Optional<EmployeesEO> findByEmployeeId(String employeeId);

    // Find employee by email
    Optional<EmployeesEO> findByEmail(String email);

  
    // Check if employee exists by email
    boolean existsByEmail(String email);

    // Check if employee exists by employee ID
    boolean existsByEmployeeId(String employeeId);
}