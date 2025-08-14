package training.iqgateway;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.net.URI;
import java.util.Date;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controllers.OffersRestController;
import training.iqgateway.entities.OfferEO;
//import training.iqgateway.entities.OfferEO;

@WebMvcTest(OffersRestController.class)
public class OffersRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private RestTemplate restTemplate;

    private OfferEO sampleOffer;

    @BeforeEach
    public void setup() {
        // Create a sample offer
        sampleOffer = new OfferEO();
        sampleOffer.set_id("offer123");
        sampleOffer.setTitle("Summer Sale");
        
        OfferEO.EligibilityCriteria eligibilityCriteria = new OfferEO.EligibilityCriteria();
        eligibilityCriteria.setMinOrderAmount(100.00);
        sampleOffer.setEligibility_criteria(eligibilityCriteria);
        
        sampleOffer.setDiscountType("PERCENTAGE");
        sampleOffer.setDiscountValue(10.0);
        sampleOffer.setCumulative(true);
        sampleOffer.setOfferActive(true);
        sampleOffer.setLogic("FIRST_ORDER");
        sampleOffer.setCreated_at(new Date());
        sampleOffer.setUpdated_at(new Date());
    }

    @Test
    public void testCreateOffer_Success() throws Exception {
        // Mock the postForObject method to return the created offer
        when(restTemplate.postForObject(
            any(URI.class), 
            any(OfferEO.class), 
            eq(OfferEO.class)
        )).thenReturn(sampleOffer);

        // Perform the POST request
        mockMvc.perform(post("/offers/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(sampleOffer)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$._id").value("offer123"))
                .andExpect(jsonPath("$.title").value("Summer Sale"));
    }

    @Test
    public void testCreateOffer_BadRequest() throws Exception {
        // Mock the postForObject method to return null
        when(restTemplate.postForObject(
            any(URI.class), 
            any(OfferEO.class), 
            eq(OfferEO.class)
        )).thenReturn(null);

        // Perform the POST request
        mockMvc.perform(post("/offers/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(sampleOffer)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testGetAllOffers_Success() throws Exception {
        // Create an array of offers
        OfferEO[] offers = {sampleOffer};

        // Mock the getForObject method to return the offers
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO[].class)
        )).thenReturn(offers);

        // Perform the GET request
        mockMvc.perform(get("/offers/all")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]._id").value("offer123"))
                .andExpect(jsonPath("$[0].title").value("Summer Sale"));
    }

    @Test
    public void testGetAllOffers_NoContent() throws Exception {
        // Mock the getForObject method to return null
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO[].class)
        )).thenReturn(null);

        // Perform the GET request
        mockMvc.perform(get("/offers/all")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testGetOfferById_Success() throws Exception {
        // Mock the getForObject method to return the offer
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO.class)
        )).thenReturn(sampleOffer);

        // Perform the GET request
        mockMvc.perform(get("/offers/id/offer123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id").value("offer123"))
                .andExpect(jsonPath("$.title").value("Summer Sale"));
    }

    @Test
    public void testGetOfferById_NotFound() throws Exception {
        // Mock the getForObject method to return null
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO.class)
        )).thenReturn(null);

        // Perform the GET request
        mockMvc.perform(get("/offers/id/unknown")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testUpdateOffer_Success() throws Exception {
        // Create an updated offer
        OfferEO updatedOffer = new OfferEO();
        updatedOffer.set_id("offer123");
        updatedOffer.setTitle("Winter Sale");
        updatedOffer.setDiscountValue(15.0);

        // Perform the PUT request
        mockMvc.perform(put("/offers/update/offer123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedOffer)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Winter Sale"))
                .andExpect(jsonPath("$.discountValue").value(15.0));
    }

    @Test
    public void testDeleteOffer_Success() throws Exception {
        // Perform the DELETE request
        mockMvc.perform(delete("/offers/delete/offer123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testGetOffersByDiscountType_Success() throws Exception {
        // Create an array of offers
        OfferEO[] offers = {sampleOffer};

        // Mock the getForObject method to return the offers
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO[].class)
        )).thenReturn(offers);

        // Perform the GET request
        mockMvc.perform(get("/offers/discount-type/PERCENTAGE")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].discountType").value("PERCENTAGE"));
    }

    @Test
    public void testGetOffersByDiscountType_NoContent() throws Exception {
        // Mock the getForObject method to return null
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO[].class)
        )).thenReturn(null);

        // Perform the GET request
        mockMvc.perform(get("/offers/discount-type/PERCENTAGE")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testGetActiveOffers_Success() throws Exception {
        // Create an array of offers
        OfferEO[] offers = {sampleOffer};

        // Mock the getForObject method to return the offers
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO[].class)
        )).thenReturn(offers);

        // Perform the GET request
        mockMvc.perform(get("/offers/active/true")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].offerActive").value(true));
    }

    @Test
    public void testToggleOfferStatus_Success() throws Exception {
        // Create an updated offer with changed status
        OfferEO updatedOffer = new OfferEO();
        updatedOffer.set_id("offer123");
        updatedOffer.setOfferActive(false);

        // Simulate the exchange method
        ResponseEntity<OfferEO> responseEntity = new ResponseEntity<>(updatedOffer, HttpStatus.OK);
        when(restTemplate.exchange(
            any(URI.class),
            eq(HttpMethod.PATCH),
            eq(null),
            eq(OfferEO.class)
        )).thenReturn(responseEntity);

        // Perform the PATCH request
        mockMvc.perform(patch("/offers/offer123/status")
                .param("active", "false")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.offerActive").value(false));
    }

   
}