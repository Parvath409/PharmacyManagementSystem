package training.iqgateway.entities;

import java.util.Date;

import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import jakarta.persistence.Id;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;


@Data
@AllArgsConstructor
@Document(collection = "offers")
public class OfferEO {
	
	public OfferEO() {
		
	}
	
    @Id
    private String _id;

    @NotBlank(message = "Title is required")
    @Field("title")
    private String title;

    @Valid
    @Field("eligibility_criteria")
    private EligibilityCriteria eligibility_criteria;

    @NotBlank(message = "Discount type is required")
    @Field("discount_type")
    private String discountType;

    @NotNull(message = "Discount value is required")
    @Positive(message = "Discount value must be positive")
    @Field("discount_value")
    private Double discountValue;

    @Field("cumulative")
    private Boolean cumulative;

    @Field("is_offer_active")
    private boolean offerActive;

    @NotBlank(message = "Logic is required")
    @Field("logic")
    private String logic;

    @Field("created_at")
    private Date created_at;

    @Field("updated_at")
    private Date updated_at;

    @Data
    public static class EligibilityCriteria {
        @Positive(message = "Minimum order amount must be positive")
        @Field("min_order_amount")
        private Double minOrderAmount;
    }
}