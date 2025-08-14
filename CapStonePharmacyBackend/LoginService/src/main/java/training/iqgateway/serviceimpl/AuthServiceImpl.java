package training.iqgateway.serviceimpl;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import training.iqgateway.entities.EmployeesEO;
import training.iqgateway.entities.LoginRequest;
import training.iqgateway.entities.LoginResponse;
import training.iqgateway.entities.Role;
import training.iqgateway.repository.EmployeesEORepository;
import training.iqgateway.repository.RoleRepository;
import training.iqgateway.service.AuthService;

@Service
public class AuthServiceImpl implements AuthService {

	 @Autowired
	    private EmployeesEORepository userRepository;

	    @Autowired
	    private RoleRepository roleRepository;

	    private static final Map<String, String> DASHBOARD_URLS = new HashMap<>();
	    static {
	        DASHBOARD_URLS.put("Patient", "/patient/dashboard");
	        DASHBOARD_URLS.put("Doctor", "/doctor/dashboard");
	        DASHBOARD_URLS.put("FrontDesk", "/frontdesk/dashboard");
	        DASHBOARD_URLS.put("BillingDesk", "/billing/dashboard");
	        DASHBOARD_URLS.put("LabTechnician", "/lab/dashboard");
	        DASHBOARD_URLS.put("Nurse", "/nurse/dashboard");
	        DASHBOARD_URLS.put("Admin", "/admin/dashboard");
	        DASHBOARD_URLS.put("Default", "/unauthorized");
	    }

	    @Override
	    public LoginResponse authenticateUser(LoginRequest loginRequest) {
	        Optional<EmployeesEO> userOptional = userRepository.findByEmail(loginRequest.getEmail());

	        if (userOptional.isEmpty()) {
	            throw new RuntimeException("Invalid credentials: User not found.");
	        }

	        EmployeesEO user = userOptional.get();

	        if (!loginRequest.getPassword().equals(user.getPassword())) {
	            throw new RuntimeException("Invalid credentials: Incorrect password.");
	        }

	        // Assuming roleId is Integer or Long; if Integer, remove trim check
	        if (user.getRoleName()== null) {
	            throw new RuntimeException("User's role ID is missing or invalid for user: " + user.getEmail());
	        }

//	        System.out.println("User roleId (custom integer): " + user.getRoleName());

	        Optional<Role> roleOptional = roleRepository.findByCustomRoleName(user.getRoleName());
	        if (roleOptional.isEmpty()) {
	            throw new RuntimeException("User role not found for role ID: " + user.getRoleName() + " associated with user: " + user.getEmail());
	        }

	        Role role = roleOptional.get();

	        String dashboardUrl = DASHBOARD_URLS.getOrDefault(role.getName(), DASHBOARD_URLS.get("Default"));

	        
	        userRepository.save(user);

	        String authToken = "mock-jwt-token-for-" + user.getId();

	        // Pass the profilePic field from user entity
	        return new LoginResponse(
	                user.getId(),
	                user.getEmail(),
	                role.getName(),
	                dashboardUrl
	               // user.getImage() // Assuming the getter is getImage() returns URL of profile pic
	        );
	    }
}
