package training.iqgateway.services;

import java.util.List;
import java.util.Optional;

import training.iqgateway.entities.FeedbackEO;

public interface FeedbackService {
    // Create a new feedback
    FeedbackEO createFeedback(FeedbackEO feedback);

    // Get all feedbacks
    List<FeedbackEO> getAllFeedbacks();
  

    // Get feedback by ID
    Optional<FeedbackEO> getFeedbackById(String id);

    // Update existing feedback
    FeedbackEO updateFeedback(String id, FeedbackEO feedback);

    // Delete feedback
    void deleteFeedback(String id);

    // Custom query methods
    List<FeedbackEO> getFeedbacksByRating(Integer rating);
}