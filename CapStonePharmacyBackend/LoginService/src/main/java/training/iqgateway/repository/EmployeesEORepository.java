package training.iqgateway.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import training.iqgateway.entities.EmployeesEO;

@Repository
public interface EmployeesEORepository extends MongoRepository<EmployeesEO, String> {
    Optional<EmployeesEO> findByEmail(String email);
}
