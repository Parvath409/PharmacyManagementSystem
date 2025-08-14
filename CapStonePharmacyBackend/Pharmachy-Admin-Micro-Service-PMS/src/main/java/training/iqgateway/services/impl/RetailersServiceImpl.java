package training.iqgateway.services.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import training.iqgateway.entities.RetailersEO;
import training.iqgateway.repositories.RetailersRepository;
import training.iqgateway.services.RetailersService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class RetailersServiceImpl implements RetailersService {
    @Autowired
    private RetailersRepository retailersRepository;

    @Override
    public RetailersEO create(RetailersEO retailer) {
        // Validate email uniqueness
        if (retailersRepository.existsByEmail(retailer.getEmail())) {
            throw new RuntimeException("Retailer with this email already exists");
        }

        // Set timestamps
        retailer.setCreatedAt(LocalDateTime.now());
        retailer.setUpdatedAt(LocalDateTime.now());
        
        // Set default active status if not specified
        if (retailer.getIsActive() == null) {
            retailer.setIsActive(true);
        }

        return retailersRepository.save(retailer);
    }

    @Override
    public List<RetailersEO> getAll() {
        return retailersRepository.findAll();
    }

    @Override
    public Optional<RetailersEO> getById(String id) {
        return retailersRepository.findById(id);
    }

    @Override
    public Optional<RetailersEO> getByEmail(String email) {
        return retailersRepository.findByEmail(email);
    }

    @Override
    public RetailersEO update(String id, RetailersEO retailerDetails) {
        RetailersEO existingRetailer = retailersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Retailer not found"));

        // Update fields
        existingRetailer.setName(retailerDetails.getName());
        existingRetailer.setContactPerson(retailerDetails.getContactPerson());
        existingRetailer.setPhoneNumber(retailerDetails.getPhoneNumber());
        
        // Check if email is being changed
        if (!existingRetailer.getEmail().equals(retailerDetails.getEmail())) {
            if (retailersRepository.existsByEmail(retailerDetails.getEmail())) {
                throw new RuntimeException("Email already in use by another retailer");
            }
            existingRetailer.setEmail(retailerDetails.getEmail());
        }
        
        existingRetailer.setAddress(retailerDetails.getAddress());
        existingRetailer.setUpdatedAt(LocalDateTime.now());

        return retailersRepository.save(existingRetailer);
    }

    @Override
    public RetailersEO disable(String id) {
        RetailersEO retailer = retailersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Retailer not found"));
        
        retailer.setIsActive(false);
        retailer.setUpdatedAt(LocalDateTime.now());
        
        return retailersRepository.save(retailer);
    }

    @Override
    public RetailersEO enable(String id) {
        RetailersEO retailer = retailersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Retailer not found"));
        
        retailer.setIsActive(true);
        retailer.setUpdatedAt(LocalDateTime.now());
        
        return retailersRepository.save(retailer);
    }

    @Override
    public void delete(String id) {
        RetailersEO retailer = retailersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Retailer not found"));
        
        retailersRepository.delete(retailer);
    }

    @Override
    public List<RetailersEO> findByName(String name) {
        return retailersRepository.findByNameContainingIgnoreCase(name);
    }

    @Override
    public List<RetailersEO> findByCity(String city) {
        return retailersRepository.findByAddress_City(city);
    }

    @Override
    public List<RetailersEO> findByState(String state) {
        return retailersRepository.findByAddress_State(state);
    }

    @Override
    public List<RetailersEO> findActive() {
        return retailersRepository.findByIsActiveTrue();
    }
}