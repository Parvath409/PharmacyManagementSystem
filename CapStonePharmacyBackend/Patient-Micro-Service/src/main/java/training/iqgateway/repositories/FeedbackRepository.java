package training.iqgateway.repositories;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;
import training.iqgateway.entities.FeedbackEO;

import java.util.List;

@Repository
public interface FeedbackRepository extends MongoRepository<FeedbackEO, String> {
    // Custom query methods
    List<FeedbackEO> findByUserId(String userId);
    List<FeedbackEO> findByRating(Integer rating);

    // Advanced query example
    @Query("{'rating': {$gte: ?0}}")
    List<FeedbackEO> findFeedbacksWithRatingGreaterThan(Integer minRating);
}