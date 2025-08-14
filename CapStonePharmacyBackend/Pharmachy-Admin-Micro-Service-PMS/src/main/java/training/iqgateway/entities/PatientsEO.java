package training.iqgateway.entities;

import java.util.Date;



import jakarta.persistence.Id;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import lombok.Data;


@Data
public class PatientsEO {
    @Id
    private String _id;

    @NotBlank(message = "First name is required")
    private String first_name;

    @NotBlank(message = "Last name is required")
    private String last_name;

    @Email(message = "Invalid email format")
    @NotBlank(message = "Email is required")
    private String email;

    @Pattern(regexp = "^\\+91\\d{10}$", message = "Phone number must be in +91 format with 10 digits")
    private String phone_number;

    @Pattern(regexp = "^(Male|Female|Other)$", message = "Invalid gender")
    private String gender;

    private Address address;

    private Date date_of_birth;

    @NotBlank(message = "Password is required")
    private String password;

    @Data
    public static class Address {
        @NotBlank(message = "Street is required")
        private String street;

        @NotBlank(message = "City is required")
        private String city;

        @NotBlank(message = "State is required")
        private String state;

        @Pattern(regexp = "^\\d{6}$", message = "Postal code must be 6 digits")
        private String postal_code;
    }
}