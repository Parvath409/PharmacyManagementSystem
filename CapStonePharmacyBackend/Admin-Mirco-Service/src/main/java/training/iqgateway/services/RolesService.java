package training.iqgateway.services;

import java.util.List;
import java.util.Optional;

import training.iqgateway.entities.RolesEO;

public interface RolesService {

	
   RolesEO createRole(RolesEO role);
    
    Optional<RolesEO> findById(String id);
    
    List<RolesEO> findAllRoles();
    
    Optional<RolesEO> findByName(String name);
    
    RolesEO updateRole(String id, RolesEO updatedRole);
    
    void deleteById(String id);
    
   
    
    
    
    

	
}
