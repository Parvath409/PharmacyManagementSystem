//package training.iqgateway.repositories;
//
//import java.util.List;
//import org.springframework.data.mongodb.repository.MongoRepository;
//import org.springframework.data.mongodb.repository.Query;
//import org.springframework.stereotype.Repository;
//import training.iqgateway.entities.OfferEO;
//
//@Repository
//public interface OffersRepository extends MongoRepository<OfferEO, String> {
//    // Find offers by discount type
//    List<OfferEO> findByDiscountType(String discountType);
//
//    // Find offers by valid days using @Query annotation
//    @Query("{'eligibility_criteria.valid_days': ?0}")
//    List<OfferEO> findByValidDay(String day);
//
//    // Find offers with discount value greater than a specific amount
//    List<OfferEO> findByDiscountValueGreaterThan(Double minDiscountValue);
//
//    // Find offers by minimum order amount
//    @Query("{'eligibility_criteria.min_order_amount': {$lte: ?0}}")
//    List<OfferEO> findByMinOrderAmountLessThanEqual(Double maxOrderAmount);
//
//    // Find cumulative offers
//    List<OfferEO> findByCumulativeTrue();
//}


package training.iqgateway.repositories;

import org.springframework.data.mongodb.repository.MongoRepository;
import training.iqgateway.entities.OfferEO;
import java.util.List;

public interface OffersRepository extends MongoRepository<OfferEO, String> {
    List<OfferEO> findByDiscountType(String discountType);
    List<OfferEO> findByOfferActive(boolean offerActive);
}