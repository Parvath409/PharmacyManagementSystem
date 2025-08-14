package training.iqgateway;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;

import training.iqgateway.controller.LoginController;
import training.iqgateway.entities.LoginRequest;
import training.iqgateway.entities.LoginResponse;
import training.iqgateway.entities.Patients;
import training.iqgateway.repository.PatientRepository;
import training.iqgateway.service.LoginService;
import training.iqgateway.serviceimpl.EmailService;
import training.iqgateway.serviceimpl.OtpUtil;

@WebMvcTest(LoginController.class)
public class LoginControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private LoginService loginService;

    @MockBean
    private PatientRepository patientRepository;

    @MockBean
    private EmailService emailService;

    @MockBean
    private OtpUtil otpUtil;

    private LoginRequest loginRequest;
    private Patients patient;

    @BeforeEach
    public void setup() {
        loginRequest = new LoginRequest();
        loginRequest.setEmail("test@example.com");
        loginRequest.setPassword("password");

        patient = new Patients(
            "1", "John", "Doe", "test@example.com", 
            null, null, null, null, "encodedPassword", null, null
        );
    }

    @Test
    public void testLogin_Success() throws Exception {
        LoginResponse mockResponse = new LoginResponse(
            "1", "John", "Doe", "Customer", "test@example.com"
        );

        when(loginService.login(any(LoginRequest.class))).thenReturn(mockResponse);

        mockMvc.perform(post("/api/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("1"))
                .andExpect(jsonPath("$.firstName").value("John"))
                .andExpect(jsonPath("$.lastName").value("Doe"))
                .andExpect(jsonPath("$.roleName").value("Customer"))
                .andExpect(jsonPath("$.email").value("test@example.com"));
    }

    @Test
    public void testLogin_Unauthorized() throws Exception {
        when(loginService.login(any(LoginRequest.class)))
            .thenThrow(new Exception("Invalid credentials"));

        mockMvc.perform(post("/api/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized())
                .andExpect(content().string("Invalid credentials"));
    }

//    @Test
//    public void testForgotPasswordInitiate_Success() throws Exception {
//        Map<String, String> request = new HashMap<>();
//        request.put("email", "test@example.com");
//
//        when(patientRepository.findByEmail("test@example.com")).thenReturn(patient);
//        when(OtpUtil.generateOtp(6)).thenReturn("123456");
//
//        mockMvc.perform(post("/api/forgot-password-initiate")
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isOk())
//                .andExpect(content().string("OTP sent to your email"));
//    }

    @Test
    public void testForgotPasswordInitiate_EmailNotFound() throws Exception {
        Map<String, String> request = new HashMap<>();
        request.put("email", "nonexistent@example.com");

        when(patientRepository.findByEmail("nonexistent@example.com")).thenReturn(null);

        mockMvc.perform(post("/api/forgot-password-initiate")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound())
                .andExpect(content().string("Email not registered."));
    }

    @Test
    public void testForgotPasswordVerify_Success() throws Exception {
        Map<String, String> request = new HashMap<>();
        request.put("email", "test@example.com");
        request.put("otp", "123456");

        patient.setResetPasswordOtp("123456");
        patient.setResetPasswordOtpExpiry(new Date(System.currentTimeMillis() + 15 * 60 * 1000));

        when(patientRepository.findByEmail("test@example.com")).thenReturn(patient);

        mockMvc.perform(post("/api/forgot-password-verify")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(content().string("OTP valid"));
    }

    @Test
    public void testForgotPasswordVerify_InvalidOTP() throws Exception {
        Map<String, String> request = new HashMap<>();
        request.put("email", "test@example.com");
        request.put("otp", "654321");

        patient.setResetPasswordOtp("123456");
        patient.setResetPasswordOtpExpiry(new Date(System.currentTimeMillis() + 15 * 60 * 1000));

        when(patientRepository.findByEmail("test@example.com")).thenReturn(patient);

        mockMvc.perform(post("/api/forgot-password-verify")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("Invalid or expired OTP"));
    }

    @Test
    public void testResetPassword_Success() throws Exception {
        Map<String, String> request = new HashMap<>();
        request.put("email", "test@example.com");
        request.put("newPassword", "newPassword123");
        request.put("otp", "123456");

        patient.setResetPasswordOtp("123456");
        patient.setResetPasswordOtpExpiry(new Date(System.currentTimeMillis() + 15 * 60 * 1000));

        when(patientRepository.findByEmail("test@example.com")).thenReturn(patient);

        mockMvc.perform(post("/api/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(content().string("Password reset successful"));
    }

    @Test
    public void testResetPassword_InvalidOTP() throws Exception {
        Map<String, String> request = new HashMap<>();
        request.put("email", "test@example.com");
        request.put("newPassword", "newPassword123");
        request.put("otp", "654321");

        patient.setResetPasswordOtp("123456");
        patient.setResetPasswordOtpExpiry(new Date(System.currentTimeMillis() + 15 * 60 * 1000));

        when(patientRepository.findByEmail("test@example.com")).thenReturn(patient);

        mockMvc.perform(post("/api/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("Invalid or expired OTP"));
    }
}