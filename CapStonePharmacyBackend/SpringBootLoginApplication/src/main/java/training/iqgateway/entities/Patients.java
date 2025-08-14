package training.iqgateway.entities;

import java.time.LocalDate;
import java.util.Date;

import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import lombok.AllArgsConstructor;
import lombok.Data;

@Document(collection = "patients")
@Data
@AllArgsConstructor
public class Patients {
    private String id;
    @Field("first_name")
    private String firstName;
    @Field("last_name")
    private String lastName;
    private String email;
    
    @Field("phone_number")
    private String phoneNumber;
    private String gender;
    private Object address;
    @Field("date_of_birth")
    private LocalDate dateOfBirth;
    private String password;
    
    private String resetPasswordOtp;
    private Date resetPasswordOtpExpiry;


}
