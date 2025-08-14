package training.iqgateway.controller;

import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.Valid;
import training.iqgateway.entities.FeedbackEO;
import training.iqgateway.services.FeedbackService;

@RestController
@RequestMapping("/feedbacks")
public class FeedbackController {
  
	
	@Autowired
    private FeedbackService feedbackService;

    // Create a new feedback
		@PostMapping
				public ResponseEntity<FeedbackEO> createFeedback(@Valid @RequestBody FeedbackEO feedback) {
		FeedbackEO createdFeedback = feedbackService.createFeedback(feedback);
		return new ResponseEntity<>(createdFeedback, HttpStatus.CREATED);
	}

	// Get all feedbacks
	@GetMapping
	public ResponseEntity<List<FeedbackEO>> getAllFeedbacks() {
		List<FeedbackEO> feedbacks = feedbackService.getAllFeedbacks();
		return ResponseEntity.ok(feedbacks);
	}

	// Get feedback by ID
	@GetMapping("/{id}")
	public ResponseEntity<FeedbackEO> getFeedbackById(@PathVariable String id) {
		Optional<FeedbackEO> feedback = feedbackService.getFeedbackById(id);
		return feedback.map(ResponseEntity::ok)
				.orElseGet(() -> ResponseEntity.notFound().build());
	}
	
	

	// Update existing feedback
	@PutMapping("/{id}")
	public ResponseEntity<FeedbackEO> updateFeedback(@PathVariable String id, @Valid @RequestBody FeedbackEO updatedFeedback) {
		FeedbackEO feedback = feedbackService.updateFeedback(id, updatedFeedback);
		return ResponseEntity.ok(feedback);
	}

	// Delete feedback
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteFeedback(@PathVariable String id) {
		feedbackService.deleteFeedback(id);
		return ResponseEntity.noContent().build();
	}
}