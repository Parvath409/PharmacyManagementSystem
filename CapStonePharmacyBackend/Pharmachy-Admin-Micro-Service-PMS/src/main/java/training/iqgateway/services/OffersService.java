//package training.iqgateway.services;
//
//import training.iqgateway.entities.OfferEO;
//import java.util.List;
//import java.util.Optional;
//
//public interface OffersService {
//    OfferEO createOffer(OfferEO offer);
//    List<OfferEO> getAllOffers();
//    Optional<OfferEO> getOfferById(String id);
//    OfferEO updateOffer(String id, OfferEO offerDetails);
//    void deleteOffer(String id);
//    List<OfferEO> getOffersByDiscountType(String discountType);
//    List<OfferEO> getOffersByDay(String day);
//}

package training.iqgateway.services;

import training.iqgateway.entities.OfferEO;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;

public interface OffersService {
    OfferEO createOffer(@Valid OfferEO offer);
    List<OfferEO> getAllOffers();
    Optional<OfferEO> getOfferById(String id);
    OfferEO updateOffer(String id, @Valid OfferEO offerDetails);
    void deleteOffer(String id);
    List<OfferEO> getOffersByDiscountType(String discountType);
    List<OfferEO> getActiveOffers(boolean offerActive);
    OfferEO toggleOfferStatus(String id, boolean active);
}