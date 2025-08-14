package training.iqgateway;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.net.URI;
import java.time.Instant;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controllers.FeedbackRestController;
import training.iqgateway.entities.FeedbackEO;

@WebMvcTest(FeedbackRestController.class)
public class FeedbackRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private RestTemplate restTemplate;

    private FeedbackEO sampleFeedback;

    @BeforeEach
    public void setup() {
        // Create a sample feedback
        sampleFeedback = new FeedbackEO();
        sampleFeedback.set_id("feedback123");
        sampleFeedback.setUserId("user123");
        sampleFeedback.setCreatedAt(Instant.now());
        sampleFeedback.setRating(4);
        sampleFeedback.setComment("Great service!");
    }

    @Test
    public void testCreateFeedback_Success() throws Exception {
        // Mock the postForObject method to return the created feedback
        when(restTemplate.postForObject(
            any(URI.class), 
            any(FeedbackEO.class), 
            eq(FeedbackEO.class)
        )).thenReturn(sampleFeedback);

        // Perform the POST request
        mockMvc.perform(post("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(sampleFeedback)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$._id").value("feedback123"))
                .andExpect(jsonPath("$.userId").value("user123"))
                .andExpect(jsonPath("$.rating").value(4))
                .andExpect(jsonPath("$.comment").value("Great service!"));
    }

    @Test
    public void testCreateFeedback_BadRequest() throws Exception {
        // Mock the postForObject method to return null
        when(restTemplate.postForObject(
            any(URI.class), 
            any(FeedbackEO.class), 
            eq(FeedbackEO.class)
        )).thenReturn(null);

        // Perform the POST request
        mockMvc.perform(post("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(sampleFeedback)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testGetAllFeedbacks_Success() throws Exception {
        // Create an array of feedbacks
        FeedbackEO[] feedbacks = {sampleFeedback};

        // Mock the getForObject method to return the feedbacks
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(FeedbackEO[].class)
        )).thenReturn(feedbacks);

        // Perform the GET request
        mockMvc.perform(get("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]._id").value("feedback123"))
                .andExpect(jsonPath("$[0].userId").value("user123"));
    }

    @Test
    public void testGetAllFeedbacks_NotFound() throws Exception {
        // Mock the getForObject method to return null
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(FeedbackEO[].class)
        )).thenReturn(null);

        // Perform the GET request
        mockMvc.perform(get("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetFeedbackById_Success() throws Exception {
        // Mock the getForObject method to return the feedback
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(FeedbackEO.class)
        )).thenReturn(sampleFeedback);

        // Perform the GET request
        mockMvc.perform(get("/feedbacks/feedback123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id").value("feedback123"))
                .andExpect(jsonPath("$.userId").value("user123"));
    }

    @Test
    public void testGetFeedbackById_NotFound() throws Exception {
        // Mock the getForObject method to return null
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(FeedbackEO.class)
        )).thenReturn(null);

        // Perform the GET request
        mockMvc.perform(get("/feedbacks/unknown")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testUpdateFeedback_Success() throws Exception {
        // Create an updated feedback
        FeedbackEO updatedFeedback = new FeedbackEO();
        updatedFeedback.set_id("feedback123");
        updatedFeedback.setUserId("user123");
        updatedFeedback.setRating(5);
        updatedFeedback.setComment("Excellent service!");

        // Mock the getForObject method to return the updated feedback
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(FeedbackEO.class)
        )).thenReturn(updatedFeedback);

        // Perform the PUT request
        mockMvc.perform(put("/feedbacks/feedback123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedFeedback)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id").value("feedback123"))
                .andExpect(jsonPath("$.rating").value(5))
                .andExpect(jsonPath("$.comment").value("Excellent service!"));
    }

    @Test
    public void testDeleteFeedback_Success() throws Exception {
        // Perform the DELETE request
        mockMvc.perform(delete("/feedbacks/feedback123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }

    // Validation Tests
    @Test
    public void testCreateFeedback_InvalidRating() throws Exception {
        // Create a feedback with an invalid rating
        FeedbackEO invalidFeedback = new FeedbackEO();
        invalidFeedback.setRating(6); // Invalid rating
        invalidFeedback.setComment("Test comment");

        // Perform the POST request
        mockMvc.perform(post("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidFeedback)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testCreateFeedback_EmptyComment() throws Exception {
        // Create a feedback with an empty comment
        FeedbackEO invalidFeedback = new FeedbackEO();
        invalidFeedback.setRating(4);
        invalidFeedback.setComment(""); // Empty comment

        // Perform the POST request
        mockMvc.perform(post("/feedbacks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidFeedback)))
                .andExpect(status().isBadRequest());
    }
}