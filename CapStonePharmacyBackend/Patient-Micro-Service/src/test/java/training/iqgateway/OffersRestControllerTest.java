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

import training.iqgateway.controller.OffersRestController;
import training.iqgateway.entities.OfferEO;

@WebMvcTest(OffersRestController.class)
public class OffersRestControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private RestTemplate restTemplate;

    private OfferEO createSampleOffer() {
        // Create EligibilityCriteria
        OfferEO.EligibilityCriteria eligibilityCriteria = new OfferEO.EligibilityCriteria();
        eligibilityCriteria.setMinOrderAmount(100.00);

        // Create OfferEO
        OfferEO offer = new OfferEO();
        offer.set_id("offer1");
        offer.setTitle("Summer Sale");
        offer.setEligibility_criteria(eligibilityCriteria);
        offer.setDiscountType("PERCENTAGE");
        offer.setDiscountValue(10.0);
        offer.setCumulative(true);
        offer.setOfferActive(true);
        offer.setLogic("FIRST_ORDER");
        offer.setCreated_at(new Date());
        offer.setUpdated_at(new Date());

        return offer;
    }

    @Test
    public void testCreateOffer() throws Exception {
        OfferEO offer = createSampleOffer();
        
        when(restTemplate.postForObject(
            any(URI.class), 
            eq(offer), 
            eq(OfferEO.class)
        )).thenReturn(offer);

        mockMvc.perform(post("/offers/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(offer)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$._id").value("offer1"));
    }

    @Test
    public void testCreateOffer_InvalidInput() throws Exception {
        // Create an invalid offer with missing required fields
        OfferEO invalidOffer = new OfferEO();
        invalidOffer.setTitle("");  // Empty title
        invalidOffer.setDiscountType("");  // Empty discount type
        invalidOffer.setDiscountValue(null);  // Null discount value
        invalidOffer.setLogic("");  // Empty logic

        mockMvc.perform(post("/offers/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidOffer)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testGetAllOffers() throws Exception {
        OfferEO[] offers = new OfferEO[]{createSampleOffer()};
        
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO[].class)
        )).thenReturn(offers);

        mockMvc.perform(get("/offers/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]._id").value("offer1"));
    }

    @Test
    public void testGetAllOffers_NoContent() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO[].class)
        )).thenReturn(null);

        mockMvc.perform(get("/offers/all"))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testGetOfferById() throws Exception {
        OfferEO offer = createSampleOffer();
        
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO.class)
        )).thenReturn(offer);

        mockMvc.perform(get("/offers/id/offer1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id").value("offer1"));
    }

    @Test
    public void testGetOfferById_NotFound() throws Exception {
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO.class)
        )).thenReturn(null);

        mockMvc.perform(get("/offers/id/unknown"))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testUpdateOffer() throws Exception {
        OfferEO offer = createSampleOffer();
        offer.setTitle("Updated Offer");

        mockMvc.perform(put("/offers/update/offer1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(offer)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated Offer"));
    }

    @Test
    public void testDeleteOffer() throws Exception {
        mockMvc.perform(delete("/offers/delete/offer1"))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testGetOffersByDiscountType() throws Exception {
        OfferEO[] offers = new OfferEO[]{createSampleOffer()};
        
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO[].class)
        )).thenReturn(offers);

        mockMvc.perform(get("/offers/discount-type/PERCENTAGE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].discountType").value("PERCENTAGE"));
    }

    @Test
    public void testGetActiveOffers() throws Exception {
        OfferEO[] offers = new OfferEO[]{createSampleOffer()};
        
        when(restTemplate.getForObject(
            any(URI.class), 
            eq(OfferEO[].class)
        )).thenReturn(offers);

        mockMvc.perform(get("/offers/active/true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].offerActive").value(true));
    }

    @Test
    public void testToggleOfferStatus() throws Exception {
        OfferEO offer = createSampleOffer();
        offer.setOfferActive(false);

        // Simulate the exchange method
        ResponseEntity<OfferEO> responseEntity = new ResponseEntity<>(offer, HttpStatus.OK);
        
        when(restTemplate.exchange(
            any(URI.class),
            eq(HttpMethod.PATCH),
            eq(null),
            eq(OfferEO.class)
        )).thenReturn(responseEntity);

        mockMvc.perform(patch("/offers/offer1/status")
                .param("active", "false"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.offerActive").value(false));
    }

    
}