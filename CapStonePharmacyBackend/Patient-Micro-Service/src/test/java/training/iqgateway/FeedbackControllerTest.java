package training.iqgateway;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.util.Collections;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controller.FeedbackController;
import training.iqgateway.entities.FeedbackEO;
import training.iqgateway.services.FeedbackService;

@WebMvcTest(FeedbackController.class)
public class FeedbackControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private FeedbackService feedbackService;

    // Helper method to create a sample Feedback
    private FeedbackEO createSampleFeedback() {
        return new FeedbackEO(
            "feedback1",
            "user123",
            Instant.now(),
            4,
            "Great service and support!"
        );
    }

    @Test
    public void testCreateFeedback() throws Exception {
        FeedbackEO feedback = createSampleFeedback();
        Mockito.when(feedbackService.createFeedback(Mockito.any(FeedbackEO.class))).thenReturn(feedback);

        mockMvc.perform(post("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(feedback)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$._id", is(feedback.get_id())))
                .andExpect(jsonPath("$.rating", is(feedback.getRating())));
    }

    @Test
    public void testCreateFeedback_ValidationFailed() throws Exception {
        // Create an invalid feedback with rating out of range
        FeedbackEO invalidFeedback = new FeedbackEO(
            "feedback1",
            "user123",
            Instant.now(),
            6,  // Invalid rating
            ""  // Empty comment
        );

        mockMvc.perform(post("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidFeedback)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testGetAllFeedbacks() throws Exception {
        FeedbackEO feedback = createSampleFeedback();
        Mockito.when(feedbackService.getAllFeedbacks()).thenReturn(Collections.singletonList(feedback));

        mockMvc.perform(get("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]._id", is(feedback.get_id())))
                .andExpect(jsonPath("$[0].rating", is(feedback.getRating())));
    }

    @Test
    public void testGetFeedbackById_Found() throws Exception {
        FeedbackEO feedback = createSampleFeedback();
        Mockito.when(feedbackService.getFeedbackById("feedback1"))
               .thenReturn(Optional.of(feedback));

        mockMvc.perform(get("/feedbacks/feedback1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id", is(feedback.get_id())))
                .andExpect(jsonPath("$.rating", is(feedback.getRating())));
    }

   

    @Test
    public void testUpdateFeedback() throws Exception {
        FeedbackEO originalFeedback = createSampleFeedback();
        FeedbackEO updatedFeedback = new FeedbackEO(
            "feedback1",
            "user123",
            Instant.now(),
            5,
            "Excellent service!"
        );

        Mockito.when(feedbackService.updateFeedback(Mockito.eq("feedback1"), Mockito.any(FeedbackEO.class)))
               .thenReturn(updatedFeedback);

        mockMvc.perform(put("/feedbacks/feedback1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedFeedback)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rating", is(5)))
                .andExpect(jsonPath("$.comment", is("Excellent service!")));
    }

    @Test
    public void testUpdateFeedback_ValidationFailed() throws Exception {
        FeedbackEO invalidFeedback = new FeedbackEO(
            "feedback1",
            "user123",
            Instant.now(),
            6,  // Invalid rating
            ""  // Empty comment
        );

        mockMvc.perform(put("/feedbacks/feedback1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidFeedback)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testDeleteFeedback() throws Exception {
        Mockito.doNothing().when(feedbackService).deleteFeedback("feedback1");

        mockMvc.perform(delete("/feedbacks/feedback1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }

    // Additional test cases for edge cases and validation
    @Test
    public void testCreateFeedback_RatingTooLow() throws Exception {
        FeedbackEO invalidFeedback = new FeedbackEO(
            "feedback1",
            "user123",
            Instant.now(),
            0,  // Rating below minimum
            "Some comment"
        );

        mockMvc.perform(post("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidFeedback)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testCreateFeedback_RatingTooHigh() throws Exception {
        FeedbackEO invalidFeedback = new FeedbackEO(
            "feedback1",
            "user123",
            Instant.now(),
            6,  // Rating above maximum
            "Some comment"
        );

        mockMvc.perform(post("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidFeedback)))
                .andExpect(status().isBadRequest());
    }
}