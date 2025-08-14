package training.iqgateway.controllers;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import training.iqgateway.entities.FeedbackEO;

@RestController
@RequestMapping("/feedbacks")
public class FeedbackRestController {

    @Autowired
    private RestTemplate restTemplate;

    private static final String FEEDBACK_SERVICE_URL = "http://localhost:9090/Patient-Micro-Service/feedbacks";

    // Create a new feedback
    @PostMapping
    public ResponseEntity<FeedbackEO> createFeedback(@RequestBody FeedbackEO feedback) {
        try {
            FeedbackEO createdFeedback = restTemplate.postForObject(
                new URI(FEEDBACK_SERVICE_URL), 
                feedback, 
                FeedbackEO.class
            );

            return createdFeedback != null 
                ? ResponseEntity.status(201).body(createdFeedback) 
                : ResponseEntity.badRequest().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Get all feedbacks
    @GetMapping
    public ResponseEntity<List<FeedbackEO>> getAllFeedbacks() {
        try {
            FeedbackEO[] feedbacks = restTemplate.getForObject(
                new URI(FEEDBACK_SERVICE_URL),
                FeedbackEO[].class
            );

            if (feedbacks == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(Arrays.asList(feedbacks));
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Get feedback by ID
    @GetMapping("/{id}")
    public ResponseEntity<FeedbackEO> getFeedbackById(@PathVariable String id) {
        try {
            FeedbackEO feedback = restTemplate.getForObject(
                new URI(FEEDBACK_SERVICE_URL + "/" + id),
                FeedbackEO.class
            );

            return feedback != null 
                ? ResponseEntity.ok(feedback) 
                : ResponseEntity.notFound().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Update existing feedback
    @PutMapping("/{id}")
    public ResponseEntity<FeedbackEO> updateFeedback(
        @PathVariable String id, 
        @RequestBody FeedbackEO updatedFeedback) {
        try {
            restTemplate.put(
                new URI(FEEDBACK_SERVICE_URL + "/" + id),
                updatedFeedback
            );
            // Assuming the service returns updated feedback on GET after update
            FeedbackEO feedback = restTemplate.getForObject(
                new URI(FEEDBACK_SERVICE_URL + "/" + id),
                FeedbackEO.class
            );
            return ResponseEntity.ok(feedback);
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    // Delete feedback
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFeedback(@PathVariable String id) {
        try {
            restTemplate.delete(
                new URI(FEEDBACK_SERVICE_URL + "/" + id)
            );
            return ResponseEntity.noContent().build();
        } catch (URISyntaxException e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
}
