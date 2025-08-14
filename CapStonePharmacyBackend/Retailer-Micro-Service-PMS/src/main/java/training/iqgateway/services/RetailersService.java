package training.iqgateway.services;

import training.iqgateway.entities.RetailersEO;
import java.util.List;
import java.util.Optional;

public interface RetailersService {
    // Create Operation
    RetailersEO create(RetailersEO retailer);
    
    // Read Operations
    List<RetailersEO> getAll();
    Optional<RetailersEO> getById(String id);
    Optional<RetailersEO> getByEmail(String email);
    
    // Update Operations
    RetailersEO update(String id, RetailersEO retailerDetails);
    RetailersEO disable(String id);
    RetailersEO enable(String id);
    
    // Delete Operation
    void delete(String id);
    
    // Search and Filter Operations
    List<RetailersEO> findByName(String name);
    List<RetailersEO> findByCity(String city);
    List<RetailersEO> findByState(String state);
    List<RetailersEO> findActive();
}