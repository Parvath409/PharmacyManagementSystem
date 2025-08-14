package training.iqgateway.servicesImpl;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import training.iqgateway.entities.FeedbackEO;
import training.iqgateway.repositories.FeedbackRepository;
import training.iqgateway.services.FeedbackService;

@Service
public class FeedbackServiceImpl implements FeedbackService {

   

    @Autowired
    public FeedbackRepository feedbackRepository;

    @Override
    public FeedbackEO createFeedback(FeedbackEO feedback) {
        // Additional validation or preprocessing can be added here
        validateFeedback(feedback);
        return feedbackRepository.save(feedback);
    }

    @Override
    public List<FeedbackEO> getAllFeedbacks() {
        return feedbackRepository.findAll();
    }

    @Override
    public Optional<FeedbackEO> getFeedbackById(String id) {
        return feedbackRepository.findById(id);
    }

    @Override
    public FeedbackEO updateFeedback(String id, FeedbackEO updatedFeedback) {
        return feedbackRepository.findById(id)
            .map(existingFeedback -> {
                // Selectively update fields
                existingFeedback.setRating(updatedFeedback.getRating());
                existingFeedback.setComment(updatedFeedback.getComment());
                
                validateFeedback(existingFeedback);
                return feedbackRepository.save(existingFeedback);
            })
            .orElseThrow(() -> new RuntimeException("Feedback not found with id: " + id));
    }

    @Override
    public void deleteFeedback(String id) {
        // Check if feedback exists before deleting
        if (!feedbackRepository.existsById(id)) {
            throw new RuntimeException("Feedback not found with id: " + id);
        }
        feedbackRepository.deleteById(id);
    }

  

    @Override
    public List<FeedbackEO> getFeedbacksByRating(Integer rating) {
        return feedbackRepository.findByRating(rating);
    }

    // Private validation method
    private void validateFeedback(FeedbackEO feedback) {
        if (feedback.getRating() == null || feedback.getRating() < 1 || feedback.getRating() > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }

        if (feedback.getComment() == null || feedback.getComment().trim().isEmpty()) {
            throw new IllegalArgumentException("Comment cannot be empty");
        }
    }
    
   

}