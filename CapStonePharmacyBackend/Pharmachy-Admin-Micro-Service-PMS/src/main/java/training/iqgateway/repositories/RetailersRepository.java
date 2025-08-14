package training.iqgateway.repositories;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import training.iqgateway.entities.RetailersEO;

import java.util.List;
import java.util.Optional;

@Repository
public interface RetailersRepository extends MongoRepository<RetailersEO, String> {
    Optional<RetailersEO> findByEmail(String email);
    List<RetailersEO> findByIsActiveTrue();
    List<RetailersEO> findByAddress_City(String city);
    List<RetailersEO> findByAddress_State(String state);
    List<RetailersEO> findByNameContainingIgnoreCase(String name);
    boolean existsByEmail(String email);
}