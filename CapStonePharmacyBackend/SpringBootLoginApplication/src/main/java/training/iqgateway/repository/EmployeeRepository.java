package training.iqgateway.repository;

import java.util.Optional;

import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import training.iqgateway.entities.Employee;

@Repository
public interface EmployeeRepository extends MongoRepository<Employee, ObjectId> {
    Employee findByEmployeeId(String employeeId);
}