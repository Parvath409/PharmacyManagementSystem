package training.iqgateway.controllers;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import training.iqgateway.entities.OfferEO;
import training.iqgateway.services.OffersService;
import java.util.List;

@RestController
@RequestMapping("/offers")
public class OffersController {
    @Autowired
    private OffersService offersService;

    // Create a new offer
    @PostMapping
    public ResponseEntity<OfferEO> createOffer(@Valid @RequestBody OfferEO offer) {
        OfferEO createdOffer = offersService.createOffer(offer);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdOffer);
    }

    // Get all offers
    @GetMapping
    public ResponseEntity<List<OfferEO>> getAllOffers() {
        List<OfferEO> offers = offersService.getAllOffers();
        return ResponseEntity.ok(offers);
    }

    // Get offer by ID
    @GetMapping("/{id}")
    public ResponseEntity<OfferEO> getOfferById(@PathVariable String id) {
        return offersService.getOfferById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Update an offer
    @PutMapping("/{id}")
    public ResponseEntity<OfferEO> updateOffer(
            @PathVariable String id, 
            @Valid @RequestBody OfferEO offerDetails) {
        OfferEO updatedOffer = offersService.updateOffer(id, offerDetails);
        return ResponseEntity.ok(updatedOffer);
    }

    // Delete an offer
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOffer(@PathVariable String id) {
        offersService.deleteOffer(id);
        return ResponseEntity.noContent().build();
    }

    // Get offers by discount type
    @GetMapping("/discount-type/{discountType}")
    public ResponseEntity<List<OfferEO>> getOffersByDiscountType(
            @PathVariable String discountType) {
        List<OfferEO> offers = offersService.getOffersByDiscountType(discountType);
        return ResponseEntity.ok(offers);
    }

    // Get active offers
    @GetMapping("/active/{offerActive}")
    public ResponseEntity<List<OfferEO>> getActiveOffers(@PathVariable String offerActive) {
    	boolean active=false;
    	if(offerActive.equals("true")) {
    		active=true;
    	}
        List<OfferEO> activeOffers = offersService.getActiveOffers(active);
        return ResponseEntity.ok(activeOffers);
    }

    // Toggle offer status
    @PatchMapping("/{id}/status")
    public ResponseEntity<OfferEO> toggleOfferStatus(
            @PathVariable String id, 
            @RequestParam boolean active) {
        OfferEO updatedOffer = offersService.toggleOfferStatus(id, active);
        return ResponseEntity.ok(updatedOffer);
    }
}