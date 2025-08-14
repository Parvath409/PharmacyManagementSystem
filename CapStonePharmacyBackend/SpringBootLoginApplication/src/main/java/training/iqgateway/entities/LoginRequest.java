package training.iqgateway.entities;

public class LoginRequest {
    private String employeeId; // for employee login
    private String email;      // for patient login
    private String password;

    // getters and setters
    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}



