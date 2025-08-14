package training.iqgateway.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import training.iqgateway.entities.Patients;

public interface PatientRepository extends MongoRepository<Patients, String> {
    Patients findByEmail(String email);
}

