package training.iqgateway.controller;


import java.util.Date;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import training.iqgateway.entities.LoginRequest;
import training.iqgateway.entities.LoginResponse;
import training.iqgateway.entities.Patients;
import training.iqgateway.repository.PatientRepository;
import training.iqgateway.service.LoginService;
import training.iqgateway.serviceimpl.EmailService;
import training.iqgateway.serviceimpl.OtpUtil;

@RestController
@RequestMapping("/api")
public class LoginController {

    private final LoginService loginService;

    @Autowired
    public LoginController(LoginService loginService) {
        this.loginService = loginService;
    }
    
    @Autowired
    private PatientRepository patientRepo;
    
    
    @Autowired
    private EmailService emailService;
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            LoginResponse response = loginService.login(loginRequest);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());
        }
    }
    

    @PostMapping("/forgot-password-initiate")
    public ResponseEntity<?> forgotPasswordInitiate(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        Patients user = patientRepo.findByEmail(email);
        if (user == null) return ResponseEntity.status(404).body("Email not registered.");

        String otp = OtpUtil.generateOtp(6);
        user.setResetPasswordOtp(otp);
        user.setResetPasswordOtpExpiry(new Date(System.currentTimeMillis() + 15*60*1000)); // 15 minutes
        patientRepo.save(user);

        emailService.sendOtp(email, otp);
        return ResponseEntity.ok("OTP sent to your email");
    }

    // 2. Verify OTP
    @PostMapping("/forgot-password-verify")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        String otp = req.get("otp");
        Patients user = patientRepo.findByEmail(email);
        if (user == null) return ResponseEntity.status(404).body("Invalid request");
        if (user.getResetPasswordOtp() == null ||
            user.getResetPasswordOtpExpiry() == null ||
            !user.getResetPasswordOtp().equals(otp) ||
            user.getResetPasswordOtpExpiry().before(new Date())) {
            return ResponseEntity.status(400).body("Invalid or expired OTP");
        }
        return ResponseEntity.ok("OTP valid");
    }

    // 3. Reset password
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        String newPassword = req.get("newPassword");
        String otp = req.get("otp");

        Patients user = patientRepo.findByEmail(email);
        if (user == null) return ResponseEntity.status(404).body("User not found");

        if (user.getResetPasswordOtp() == null ||
            user.getResetPasswordOtpExpiry() == null ||
            !user.getResetPasswordOtp().equals(otp) ||
            user.getResetPasswordOtpExpiry().before(new Date())) {
            return ResponseEntity.status(400).body("Invalid or expired OTP");
        }

        // Set new password
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        user.setPassword(encoder.encode(newPassword));
        // Clear otp fields
        user.setResetPasswordOtp(null);
        user.setResetPasswordOtpExpiry(null);
        patientRepo.save(user);

        return ResponseEntity.ok("Password reset successful");
    }
}