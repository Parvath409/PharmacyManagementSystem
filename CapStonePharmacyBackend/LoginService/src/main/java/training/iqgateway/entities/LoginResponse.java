package training.iqgateway.entities;

import java.util.Objects;

public class LoginResponse {

    private String userId;
    private String username;
    private String email;
    private String role;
    private String dashboardUrl;
    private String token;
    private String profilePic;  // Added field for profile picture URL

    public LoginResponse() {}

    public LoginResponse(String userId, String username, String email, String role, String dashboardUrl, String token, String profilePic) {
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.role = role;
        this.dashboardUrl = dashboardUrl;
        this.token = token;
        this.profilePic = profilePic;
    }

    // Getters and setters
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getDashboardUrl() { return dashboardUrl; }
    public void setDashboardUrl(String dashboardUrl) { this.dashboardUrl = dashboardUrl; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getProfilePic() { return profilePic; }
    public void setProfilePic(String profilePic) { this.profilePic = profilePic; }

    @Override
    public String toString() {
        return "LoginResponse{" +
               "userId='" + userId + '\'' +
               ", username='" + username + '\'' +
               ", email='" + email + '\'' +
               ", role='" + role + '\'' +
               ", dashboardUrl='" + dashboardUrl + '\'' +
               ", token='[PROTECTED]'" +
               ", profilePic='" + profilePic + '\'' +
               '}';
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof LoginResponse)) return false;
        LoginResponse that = (LoginResponse) o;
        return Objects.equals(userId, that.userId) &&
               Objects.equals(username, that.username) &&
               Objects.equals(email, that.email) &&
               Objects.equals(role, that.role) &&
               Objects.equals(dashboardUrl, that.dashboardUrl);a
              
    }

    @Override
    public int hashCode() {
        return Objects.hash(userId, username, email, role, dashboardUrl, token, profilePic);
    }
}
