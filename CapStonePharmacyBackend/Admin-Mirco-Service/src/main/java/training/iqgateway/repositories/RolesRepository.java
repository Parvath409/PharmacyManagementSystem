package training.iqgateway.repositories;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import training.iqgateway.entities.RolesEO;

@Repository
public interface RolesRepository extends MongoRepository<RolesEO, String> {
    
    RolesEO findByName(String name);
    
}
