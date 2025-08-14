package training.iqgateway.entities;

public class LoginResponse {
    private String id;  // employeeId or patient id
    private String firstName;
    private String lastName;
    private String roleName; // for employee roles, or "customer" for patients
    private String email;


    public LoginResponse(String id, String firstName, String lastName, String roleName, String dashboard, String email) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.roleName = roleName;
        this.email=email;
    }

	public String getId() {
		return id;
	}

	public void setId(String id) {
		this.id = id;
	}

	public String getFirstName() {
		return firstName;
	}

	public void setFirstName(String firstName) {
		this.firstName = firstName;
	}

	public String getLastName() {
		return lastName;
	}

	public void setLastName(String lastName) {
		this.lastName = lastName;
	}

	public String getRoleName() {
		return roleName;
	}

	public void setRoleName(String roleName) {
		this.roleName = roleName;
	}

	@Override
	public String toString() {
		return "LoginResponse [id=" + id + ", firstName=" + firstName + ", lastName=" + lastName + ", roleName="
				+ roleName + ", email=" + email + "]";
	}

	public String getEmail() {
		return email;
	}

	public LoginResponse(String id, String firstName, String lastName, String roleName, String email) {
		super();
		this.id = id;
		this.firstName = firstName;
		this.lastName = lastName;
		this.roleName = roleName;
		this.email = email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public LoginResponse(String id, String firstName, String lastName, String roleName) {
		super();
		this.id = id;
		this.firstName = firstName;
		this.lastName = lastName;
		this.roleName = roleName;
	}
	
    
}







