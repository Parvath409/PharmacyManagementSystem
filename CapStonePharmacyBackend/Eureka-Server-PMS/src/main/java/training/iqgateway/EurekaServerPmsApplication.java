package training.iqgateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

@SpringBootApplication
@EnableEurekaServer
public class EurekaServerPmsApplication {

	public static void main(String[] args) {
		SpringApplication.run(EurekaServerPmsApplication.class, args);
	}

}
