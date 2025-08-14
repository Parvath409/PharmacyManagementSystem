package training.iqgateway.entities;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;


@Data
@AllArgsConstructor
@Document(collection = "medicines")
public class MedicineEO {

    @Id
    private String id;

    @Field("medicine")
    @Valid
    @NotNull(message = "Medicine details cannot be null")
    private Medicine medicine;

    @Field("batches")
    @Valid
    private List<Batch> batches;

    @Field("total_stock")
    @Min(value = 0, message = "Total stock cannot be negative")
    private Integer totalStock;

    @Field("minimum_stock_level")
    @Min(value = 0, message = "Minimum stock level cannot be negative")
    private Integer minimumStockLevel;

    @Field("maximum_stock_level")
    @Min(value = 1, message = "Maximum stock level must be greater than 0")
    private Integer maximumStockLevel;

    @Field("reorder_point")
    @Min(value = 0, message = "Reorder point cannot be negative")
    private Integer reorderPoint;

    @Field("stock_status")
    private String stockStatus;

    @Field("last_updated")
    private Date lastUpdated;
    
    private String image;
    
    

    @Data
    @AllArgsConstructor
    public static class Medicine {
        @Field("name")
        @NotBlank(message = "Medicine name is required")
        private String name;

        @Field("description")
        private String description;

        @Field("category")
        @NotBlank(message = "Medicine category is required")
        private String category;

        @Field("manufacturer")
        @NotBlank(message = "Manufacturer is required")
        private String manufacturer;

        @Field("price")
        @DecimalMin(value = "0.0", message = "Price must be non-negative")
        private BigDecimal price;

        @Field("added_at")
        private Date addedAt;

        @Field("med_img")
        private String medImg;
        
        private String imageData;
        
        private String imageType;
        
    }

    @Data
    @AllArgsConstructor
    public static class Batch {
        @Field("batch_no")
        @NotBlank(message = "Batch number is required")
        private String batchNo;

        @Field("quantity")
        @Min(value = 0, message = "Batch quantity cannot be negative")
        private Integer quantity;

        @Field("manufacture_date")
        private Date manufactureDate;

        @Field("expiry_date")
        private Date expiryDate;

        @Field("purchase_price")
        @DecimalMin(value = "0.0", message = "Purchase price must be non-negative")
        private BigDecimal purchasePrice;

        @Field("status")
        private String status;
    }
}