//package training.iqgateway.services.impl;
//
//import jakarta.validation.Valid;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//
//import training.iqgateway.entities.OfferEO;
//import training.iqgateway.repositories.OffersRepository;
//import training.iqgateway.services.OffersService;
//import java.util.Date;
//import java.util.List;
//import java.util.Optional;
//
//@Service
//public class OffersServiceImpl implements OffersService {
//    @Autowired
//    private OffersRepository offersRepository;
//
//    @Override
//    public OfferEO createOffer(@Valid OfferEO offer) {
//        offer.setCreated_at(new Date());
//        offer.setUpdated_at(new Date());
//        return offersRepository.save(offer);
//    }
//
//    @Override
//    public List<OfferEO> getAllOffers() {
//        return offersRepository.findAll();
//    }
//
//    @Override
//    public Optional<OfferEO> getOfferById(String id) {
//        return offersRepository.findById(id);
//    }
//
//    @Override
//    public OfferEO updateOffer(String id, @Valid OfferEO offerDetails) {
//        OfferEO existingOffer = offersRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Offer not found"));
//        
//        existingOffer.setTitle(offerDetails.getTitle());
//        existingOffer.setEligibility_criteria(offerDetails.getEligibility_criteria());
//        existingOffer.setDiscountType(offerDetails.getDiscountType());
//        existingOffer.setDiscountValue(offerDetails.getDiscountValue());
//        existingOffer.setCumulative(offerDetails.getCumulative());
//        existingOffer.setLogic(offerDetails.getLogic());
//        existingOffer.setUpdated_at(new Date());
//
//        return offersRepository.save(existingOffer);
//    }
//
//    @Override
//    public void deleteOffer(String id) {
//        OfferEO offer = offersRepository.findById(id)
//            .orElseThrow(() -> new RuntimeException("Offer not found"));
//        offersRepository.delete(offer);
//    }
//
//    @Override
//    public List<OfferEO> getOffersByDiscountType(String discountType) {
//        return offersRepository.findByDiscountType(discountType);
//    }
//
//    @Override
//    public List<OfferEO> getOffersByDay(String day) {
//        return offersRepository.findByValidDay(day);
//    }
//}

package training.iqgateway.services.impl;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import training.iqgateway.entities.OfferEO;
import training.iqgateway.repositories.OffersRepository;
import training.iqgateway.services.OffersService;
import java.util.Date;
import java.util.List;
import java.util.Optional;

@Service
public class OffersServiceImpl implements OffersService {
    @Autowired
    private OffersRepository offersRepository;

    @Override
    public OfferEO createOffer(@Valid OfferEO offer) {
        // Set default to active when creating if not specified
        if (offer.isOfferActive() == false) {
            offer.setOfferActive(true);
        }
        
        // Set creation and update timestamps
        offer.setCreated_at(new Date());
        offer.setUpdated_at(new Date());
        
        return offersRepository.save(offer);
    }

    @Override
    public List<OfferEO> getAllOffers() {
        return offersRepository.findAll();
    }

    @Override
    public Optional<OfferEO> getOfferById(String id) {
        return offersRepository.findById(id);
    }

    @Override
    public OfferEO updateOffer(String id, @Valid OfferEO offerDetails) {
        // Find existing offer
        OfferEO existingOffer = offersRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Offer not found with id: " + id));
        
        // Update offer details
        existingOffer.setTitle(offerDetails.getTitle());
        existingOffer.setEligibility_criteria(offerDetails.getEligibility_criteria());
        existingOffer.setDiscountType(offerDetails.getDiscountType());
        existingOffer.setDiscountValue(offerDetails.getDiscountValue());
        existingOffer.setCumulative(offerDetails.getCumulative());
        existingOffer.setOfferActive(offerDetails.isOfferActive());
        existingOffer.setLogic(offerDetails.getLogic());
        
        // Update timestamp
        existingOffer.setUpdated_at(new Date());
        
        return offersRepository.save(existingOffer);
    }

    @Override
    public void deleteOffer(String id) {
        // Check if offer exists before deleting
        OfferEO offer = offersRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Offer not found with id: " + id));
        
        offersRepository.delete(offer);
    }

    @Override
    public List<OfferEO> getOffersByDiscountType(String discountType) {
        return offersRepository.findByDiscountType(discountType);
    }

    // Method to get active offers
    @Override
    public List<OfferEO> getActiveOffers(boolean offerActive) {
        return offersRepository.findByOfferActive(offerActive);
    }

    // Method to activate/deactivate an offer
    @Override
    public OfferEO toggleOfferStatus(String id, boolean active) {
        OfferEO existingOffer = offersRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Offer not found with id: " + id));
        
        existingOffer.setOfferActive(active);
        existingOffer.setUpdated_at(new Date());
        
        return offersRepository.save(existingOffer);
    }
}