package training.iqgateway;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Collections;
import java.util.Date;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controllers.OffersController;
import training.iqgateway.entities.OfferEO;
import training.iqgateway.services.OffersService;

@WebMvcTest(OffersController.class)
public class OffersControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private OffersService offersService;

    // Helper method to create a sample Offer
    private OfferEO createSampleOffer() {
        OfferEO.EligibilityCriteria eligibilityCriteria = new OfferEO.EligibilityCriteria();
        eligibilityCriteria.setMinOrderAmount(100.00);

        return new OfferEO(
            "offer1",
            "Summer Sale",
            eligibilityCriteria,
            "PERCENTAGE",
            10.0,
            true,
            true,
            "FIRST_ORDER",
            new Date(),
            new Date()
        );
    }

    @Test
    public void testCreateOffer() throws Exception {
        OfferEO offer = createSampleOffer();
        Mockito.when(offersService.createOffer(Mockito.any(OfferEO.class))).thenReturn(offer);

        mockMvc.perform(post("/offers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(offer)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$._id", is(offer.get_id())))
                .andExpect(jsonPath("$.title", is(offer.getTitle())));
    }

    @Test
    public void testCreateOffer_ValidationFailed() throws Exception {
        // Create an invalid offer with missing required fields
        OfferEO invalidOffer = new OfferEO(
            "offer1",
            "",  // Empty title
            null,
            "",  // Empty discount type
            null,
            true,
            true,
            "",  // Empty logic
            new Date(),
            new Date()
        );

        mockMvc.perform(post("/offers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidOffer)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testGetAllOffers() throws Exception {
        OfferEO offer = createSampleOffer();
        Mockito.when(offersService.getAllOffers()).thenReturn(Collections.singletonList(offer));

        mockMvc.perform(get("/offers")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]._id", is(offer.get_id())))
                .andExpect(jsonPath("$[0].title", is(offer.getTitle())));
    }

    @Test
    public void testGetOfferById_Found() throws Exception {
        OfferEO offer = createSampleOffer();
        Mockito.when(offersService.getOfferById("offer1"))
               .thenReturn(Optional.of(offer));

        mockMvc.perform(get("/offers/offer1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._id", is(offer.get_id())))
                .andExpect(jsonPath("$.title", is(offer.getTitle())));
    }

    @Test
    public void testGetOfferById_NotFound() throws Exception {
        Mockito.when(offersService.getOfferById("unknown"))
               .thenReturn(Optional.empty());

        mockMvc.perform(get("/offers/unknown")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testUpdateOffer() throws Exception {
        OfferEO originalOffer = createSampleOffer();
        OfferEO updatedOffer = createSampleOffer();
        updatedOffer.setTitle("Winter Sale");
        updatedOffer.setDiscountValue(15.0);

        Mockito.when(offersService.updateOffer(Mockito.eq("offer1"), Mockito.any(OfferEO.class)))
               .thenReturn(updatedOffer);

        mockMvc.perform(put("/offers/offer1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedOffer)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title", is("Winter Sale")))
                .andExpect(jsonPath("$.discountValue", is(15.0)));
    }

    @Test
    public void testDeleteOffer() throws Exception {
        Mockito.doNothing().when(offersService).deleteOffer("offer1");

        mockMvc.perform(delete("/offers/offer1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testGetOffersByDiscountType() throws Exception {
        OfferEO offer = createSampleOffer();
        Mockito.when(offersService.getOffersByDiscountType("PERCENTAGE"))
               .thenReturn(Collections.singletonList(offer));

        mockMvc.perform(get("/offers/discount-type/PERCENTAGE")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].discountType", is("PERCENTAGE")));
    }

    @Test
    public void testGetActiveOffers() throws Exception {
        OfferEO offer = createSampleOffer();
        Mockito.when(offersService.getActiveOffers(true))
               .thenReturn(Collections.singletonList(offer));

        mockMvc.perform(get("/offers/active/true")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].offerActive", is(true)));
    }

    @Test
    public void testToggleOfferStatus() throws Exception {
        OfferEO offer = createSampleOffer();
        offer.setOfferActive(false);

        Mockito.when(offersService.toggleOfferStatus(Mockito.eq("offer1"), Mockito.eq(false)))
               .thenReturn(offer);

        mockMvc.perform(patch("/offers/offer1/status")
                .param("active", "false")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.offerActive", is(false)));
    }

    // Additional validation test cases
    @Test
    public void testCreateOffer_InvalidDiscountValue() throws Exception {
        OfferEO invalidOffer = createSampleOffer();
        invalidOffer.setDiscountValue(-5.0);  // Negative discount value

        mockMvc.perform(post("/offers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidOffer)))
                .andExpect(status().isBadRequest());
    }
}