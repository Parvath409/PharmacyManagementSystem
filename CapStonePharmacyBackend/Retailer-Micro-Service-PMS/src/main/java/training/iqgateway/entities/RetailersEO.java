package training.iqgateway.entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;


import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@Document(collection = "retailers")
public class RetailersEO {
    @Id
    private String id;

    @Field("name")
    @NotBlank(message = "Retailer name is required")
    private String name;

    @Field("contact_person")
    @NotBlank(message = "Contact person is required")
    private String contactPerson;

    @Field("phone_number")
    @NotBlank(message = "Phone number is required")
    private String phoneNumber;

    @Field("email")
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Indexed(unique = true)
    private String email;

    @Field("address")
    private Address address;

    @Field("is_active")
    private Boolean isActive = true;

    @Field("created_at")
    private LocalDateTime createdAt;

    @Field("updated_at")
    private LocalDateTime updatedAt;

    // Nested Address class
    @Data
    @AllArgsConstructor
    public static class Address {
        @Field("street")
        private String street;

        @Field("city")
        private String city;

        @Field("state")
        private String state;

        @Field("postal_code")
        private String postalCode;

        @Field("country")
        private String country;
    }
}