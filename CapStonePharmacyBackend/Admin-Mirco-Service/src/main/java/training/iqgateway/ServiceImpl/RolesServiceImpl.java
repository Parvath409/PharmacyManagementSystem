package training.iqgateway.ServiceImpl;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import training.iqgateway.entities.RolesEO;
import training.iqgateway.repositories.RolesRepository;
import training.iqgateway.services.RolesService;

@Service
public class RolesServiceImpl implements RolesService {

	@Autowired
	private RolesRepository rolesRepository;
	
	@Override
	public RolesEO createRole(RolesEO role) {
		
		return rolesRepository.save(role);
	}
    
	
	@Override
	public List<RolesEO> findAllRoles() {
		
		return rolesRepository.findAll();
	}
     
	
	@Override
	public Optional<RolesEO> findById(String id) {
		
		return rolesRepository.findById(id);
	}
    
	
	@Override
	public Optional<RolesEO> findByName(String name) {
		
		System.out.println("Finding role by name: " + name);
		return rolesRepository.findByName(name) != null ? 
				Optional.of(rolesRepository.findByName(name)) : Optional.empty();
	}

	@Override
	public RolesEO updateRole(String id, RolesEO updatedRole) {
		RolesEO existingRole= rolesRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Role not found with id: " + id));
		 existingRole.setDescription(updatedRole.getDescription());
		 return rolesRepository.save(existingRole);
	}
    
	@Override
	public void deleteById(String id) {
		
		 rolesRepository.deleteById(id);
		
	}

	
}
