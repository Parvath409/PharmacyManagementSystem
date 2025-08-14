package training.iqgateway.entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Document(collection = "purchase_orders")
public class PurchaseOrderEO {
    @Id
    private String id;

    @Field("retailer_id")
    @NotBlank(message = "Retailer ID is required")
    private String retailerId;

    @Field("status")
    @NotBlank(message = "Status is required")
    private String status = "raised";

    @Field("created_at")
    private LocalDateTime createdAt;

    @Field("updated_at")
    private LocalDateTime updatedAt;

    @Field("items")
    @NotEmpty(message = "Purchase order must have at least one item")
    private List<PurchaseOrderItem> items;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class PurchaseOrderItem {
        @Field("medicine_id")
        @NotBlank(message = "Medicine ID is required")
        private String medicineId;

        @Field("quantity")
        private int quantity;
    }
}