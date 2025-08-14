package training.iqgateway.service;
import training.iqgateway.entities.LoginRequest;
import training.iqgateway.entities.LoginResponse;

public interface LoginService {
	   LoginResponse login(LoginRequest loginRequest) throws Exception;
}
