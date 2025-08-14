package training.iqgateway.repositories;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import training.iqgateway.entities.PatientsEO;


import java.util.Optional;

@Repository
public interface PatientRepository extends MongoRepository<PatientsEO, String> {
    // Find patient by email
    Optional<PatientsEO> findByEmail(String email);

    // Check if patient exists by email
    boolean existsByEmail(String email);

 

    
}