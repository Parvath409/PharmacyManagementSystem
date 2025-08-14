package training.iqgateway.entities;

import lombok.Data;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
@AllArgsConstructor
@Document(collection = "orders")
public class OrderEO {
    @Id
    private String _id;

    @Field("ordered_by")
    @NotBlank(message = "Ordered by user ID is required")
    private String ordered_by;

    @Field("order_date")
    @NotNull(message = "Order date is required")
    private Instant order_date;

    @Field("order_items")
    @Valid
    @NotEmpty(message = "Order must have at least one item")
    private List<OrderItem> order_items;

    @Field("prescription")
    @Valid
    private Prescription prescription;

    @Field("billing_details")
    @Valid
    @NotNull(message = "Billing details are required")
    private BillingDetails billing_details;

    @Field("order_status")
    @NotBlank(message = "Order status is required")
    private String order_status;

    @Field("order_tracking")
    @Valid
    private OrderTracking order_tracking;

    @Data
    @AllArgsConstructor
    public static class OrderItem {
        @Field("medicine_id")
        @NotBlank(message = "Medicine ID is required")
        private String medicine_id;

        @Field("requested_quantity")
        @Positive(message = "Requested quantity must be positive")
        private Integer requested_quantity;

        @Field("approved_quantity")
        @PositiveOrZero(message = "Approved quantity must be non-negative")
        private Integer approved_quantity;

        @Field("unit_price")
        @Positive(message = "Unit price must be positive")
        private BigDecimal unit_price;

        @Field("total_requested_price")
        @Positive(message = "Total requested price must be positive")
        private BigDecimal total_requested_price;

        @Field("total_approved_price")
        @PositiveOrZero(message = "Total approved price must be non-negative")
        private BigDecimal total_approved_price;
    }

    @Data
    @AllArgsConstructor
    public static class Prescription {
        @Field("document")
        @Valid
        private Document document;

        @Data
        @AllArgsConstructor
        public static class Document {
            @Field("name")
            @NotBlank(message = "Document name is required")
            private String name;

            @Field("type")
            @NotBlank(message = "Document type is required")
            private String type;

            @Field("size")
            @Positive(message = "Document size must be positive")
            private Long size;

            @Field("data")
            @NotBlank(message = "Document data is required")
            private String data;
        }
    }

    @Data
    @AllArgsConstructor
    public static class BillingDetails {
        @Field("subtotal_requested")
        @Positive(message = "Subtotal requested must be positive")
        private BigDecimal subtotal_requested;

        @Field("subtotal_approved")
        @PositiveOrZero(message = "Subtotal approved must be non-negative")
        private BigDecimal subtotal_approved;

        @Field("applied_offers")
        @Valid
        private List<AppliedOffer> applied_offers;

        @Field("total_amount_approved")
        @PositiveOrZero(message = "Total amount approved must be non-negative")
        private BigDecimal total_amount_approved;

        @Field("gst_calculation")
        @Valid
        @NotNull(message = "GST calculation is required")
        private GstCalculation gst_calculation;

        @Field("final_total")
        @Valid
        @NotNull(message = "Final total is required")
        private FinalTotal final_total;

        @Field("approval_status")
        @NotBlank(message = "Approval status is required")
        private String approval_status;

        @Field("payment_status")
        @NotBlank(message = "Payment status is required")
        private String payment_status;
        
        private Document doc;

        @Data
        @AllArgsConstructor
        public static class AppliedOffer {
            @Field("offer_id")
            @NotBlank(message = "Offer ID is required")
            private String offer_id;

            @Field("discount_amount")
            @PositiveOrZero(message = "Discount amount must be non-negative")
            private BigDecimal discount_amount;

            @Field("discount_type")
            @NotBlank(message = "Discount type is required")
            private String discount_type;

            @Field("discount_percentage")
            @Min(value = 0, message = "Discount percentage must be at least 0")
            @Max(value = 100, message = "Discount percentage must be at most 100")
            private BigDecimal discount_percentage;
        }

        @Data
        @AllArgsConstructor
        public static class GstCalculation {
            @Field("gst_rate")
            @DecimalMin(value = "0.0", message = "GST rate must be non-negative")
            @DecimalMax(value = "1.0", message = "GST rate must be at most 1.0")
            private BigDecimal gst_rate;

            @Field("gst_type")
            @NotBlank(message = "GST type is required")
            private String gst_type;

            @Field("cgst_amount")
            @PositiveOrZero(message = "CGST amount must be non-negative")
            private BigDecimal cgst_amount;

            @Field("sgst_amount")
            @PositiveOrZero(message = "SGST amount must be non-negative")
            private BigDecimal sgst_amount;

            @Field("total_gst_amount")
            @PositiveOrZero(message = "Total GST amount must be non-negative")
            private BigDecimal total_gst_amount;
        }

        @Data
        @AllArgsConstructor
        public static class FinalTotal {
            @Field("subtotal_after_discount")
            @PositiveOrZero(message = "Subtotal after discount must be non-negative")
            private BigDecimal subtotal_after_discount;

            @Field("gst_total")
            @PositiveOrZero(message = "GST total must be non-negative")
            private BigDecimal gst_total;

            @Field("grand_total")
            @PositiveOrZero(message = "Grand total must be non-negative")
            private BigDecimal grand_total;
        }
        @Data
        @AllArgsConstructor
        public static class Document {
            @Field("name")
            @NotBlank(message = "Document name is required")
            private String name;

            @Field("type")
            @NotBlank(message = "Document type is required")
            private String type;

            @Field("size")
            @Positive(message = "Document size must be positive")
            private Long size;

            @Field("data")
            @NotBlank(message = "Document data is required")
            private String data;
        }
    }

    @Data
    @AllArgsConstructor
    public static class OrderTracking {
        @Field("stage_history")
        @NotEmpty(message = "Stage history cannot be empty")
        @Valid
        private List<StageHistory> stage_history;

        @Data
        @AllArgsConstructor
        public static class StageHistory {
            @Field("stage")
            @NotBlank(message = "Stage is required")
            private String stage;

            @Field("timestamp")
            @NotNull(message = "Timestamp is required")
            private Instant timestamp;
        }
    }
}