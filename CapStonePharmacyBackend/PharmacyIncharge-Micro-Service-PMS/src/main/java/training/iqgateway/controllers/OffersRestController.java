
package training.iqgateway.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import java.net.URI;
import java.net.URISyntaxException;
import training.iqgateway.entities.OfferEO;

@RestController
@RequestMapping("/offers")
public class OffersRestController {
    @Autowired
    private RestTemplate restTemplate;

    // Base URL for Pharmacy Admin Micro Service
    private static final String OFFERS_SERVICE_URL = "http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/offers";

    // Create a new offer
    @PostMapping("/add")
    public ResponseEntity<OfferEO> createOffer(@RequestBody OfferEO offer) {
        try {
            OfferEO createdOffer = restTemplate.postForObject(
                new URI(OFFERS_SERVICE_URL),
                offer,
                OfferEO.class
            );
            return createdOffer != null
                ? ResponseEntity.status(HttpStatus.CREATED).body(createdOffer)
                : ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        } catch (URISyntaxException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (RestClientException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        }
    }

    // Get all offers
    @GetMapping("/all")
    public ResponseEntity<OfferEO[]> getAllOffers() {
        try {
            OfferEO[] offers = restTemplate.getForObject(
                new URI(OFFERS_SERVICE_URL),
                OfferEO[].class
            );
            if (offers == null || offers.length == 0) {
                return ResponseEntity.noContent().build();
            }
            return ResponseEntity.ok(offers);
        } catch (URISyntaxException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (RestClientException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        }
    }

    // Get offer by ID
    @GetMapping("/id/{id}")
    public ResponseEntity<OfferEO> getOfferById(@PathVariable String id) {
        try {
            OfferEO offer = restTemplate.getForObject(
                new URI(OFFERS_SERVICE_URL + "/" + id),
                OfferEO.class
            );
            return offer != null
                ? ResponseEntity.ok(offer)
                : ResponseEntity.notFound().build();
        } catch (URISyntaxException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (RestClientException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        }
    }

    // Update an offer
    @PutMapping("/update/{id}")
    public ResponseEntity<OfferEO> updateOffer(
            @PathVariable String id,
            @RequestBody OfferEO offerDetails
    ) {
        try {
            restTemplate.put(
                new URI(OFFERS_SERVICE_URL + "/" + id),
                offerDetails
            );
            return ResponseEntity.ok(offerDetails);
        } catch (URISyntaxException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (RestClientException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        }
    }

    // Delete an offer
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Void> deleteOffer(@PathVariable String id) {
        try {
            restTemplate.delete(
                new URI(OFFERS_SERVICE_URL + "/" + id)
            );
            return ResponseEntity.noContent().build();
        } catch (URISyntaxException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (RestClientException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        }
    }

    // Get offers by discount type
    @GetMapping("/discount-type/{discountType}")
    public ResponseEntity<OfferEO[]> getOffersByDiscountType(@PathVariable String discountType) {
        try {
            OfferEO[] offers = restTemplate.getForObject(
                new URI(OFFERS_SERVICE_URL + "/discount-type/" + discountType),
                OfferEO[].class
            );
            if (offers == null || offers.length == 0) {
                return ResponseEntity.noContent().build();
            }
            return ResponseEntity.ok(offers);
        } catch (URISyntaxException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (RestClientException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        }
    }

    // Get active offers
    @GetMapping("/active/{offerActive}")
    public ResponseEntity<OfferEO[]> getActiveOffers(@PathVariable String offerActive) {
        try {
            boolean active = offerActive.equals("true");
            OfferEO[] activeOffers = restTemplate.getForObject(
                new URI(OFFERS_SERVICE_URL + "/active/" + active),
                OfferEO[].class
            );
            if (activeOffers == null || activeOffers.length == 0) {
                return ResponseEntity.noContent().build();
            }
            return ResponseEntity.ok(activeOffers);
        } catch (URISyntaxException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (RestClientException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        }
    }

    // Toggle offer status
    @PatchMapping("/{id}/status")
    public ResponseEntity<OfferEO> toggleOfferStatus(
            @PathVariable String id,
            @RequestParam boolean active
    ) {
        try {
            OfferEO updatedOffer = restTemplate.exchange(
                new URI(OFFERS_SERVICE_URL + "/"+ "/status?active=" + active),
                org.springframework.http.HttpMethod.PATCH,
                null,
                OfferEO.class
            ).getBody();
            return updatedOffer != null
                ? ResponseEntity.ok(updatedOffer)
                : ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        } catch (URISyntaxException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (RestClientException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        }
    }
}