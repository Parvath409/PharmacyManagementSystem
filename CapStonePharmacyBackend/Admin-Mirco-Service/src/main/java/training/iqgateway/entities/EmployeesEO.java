package training.iqgateway.entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
//import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Document(collection = "employees")
public class EmployeesEO {
    @Id
    private String id;

    @Field("employeeId")
    @Indexed(unique = true)
    private String employeeId;

    @Field("firstname")
    @NotBlank(message = "First name is required")
    private String firstname;

    @Field("lastname")
    @NotBlank(message = "Last name is required")
    private String lastname;

    @Field("password")
    @NotBlank(message = "Password is required")
    private String password;

    @Field("email")
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Indexed(unique = true)
    private String email;

    @Field("roleName")
    @NotBlank(message = "Role name is required")
    private String roleName;

    // Optional: Reference to Role if you want to establish a relationship
//    @DBRef
//    private RolesEO role;
}