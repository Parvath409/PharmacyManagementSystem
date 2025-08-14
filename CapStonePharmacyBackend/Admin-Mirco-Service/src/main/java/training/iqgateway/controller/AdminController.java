package training.iqgateway.controller;

import java.util.List;
import java.util.Optional;

import org.apache.hc.core5.http.HttpStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import training.iqgateway.entities.EmployeesEO;
import training.iqgateway.entities.RolesEO;
import training.iqgateway.services.EmployeeService;
import training.iqgateway.services.RolesService;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "*")
public class AdminController {
   
	@Autowired
	private RolesService roleService;
	
	@Autowired 
	private EmployeeService employeeService;
	
	//Fetch all roles
	@GetMapping("/roles")
	public ResponseEntity<List<RolesEO>> fetAllRoles(){
		
		List<RolesEO> roles= roleService.findAllRoles();
		return ResponseEntity.ok(roles);
	}
	
	//Fetch role by name
	@GetMapping("/role/name/{roleName}")
	public ResponseEntity<RolesEO> fetchbyRoleName(@PathVariable  String roleName){
		 Optional<RolesEO> role = roleService.findByName(roleName);
	       return role.map(ResponseEntity::ok)
	               .orElseGet(() -> ResponseEntity.notFound().build());
		
	}
	
	
	@GetMapping("/role/id/{id}")
	public ResponseEntity<RolesEO> fetchbyId(@PathVariable String id){
		return roleService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
		
	}
	
	//Create a new role
	@PostMapping("/role/add")
    public ResponseEntity<RolesEO> createRole(@Valid @RequestBody RolesEO role) {
        RolesEO createdRole = roleService.createRole(role);
		if (createdRole == null) {	
			return ResponseEntity.status(HttpStatus.SC_BAD_REQUEST).build();
		}
        return ResponseEntity.ok(createdRole);
    }
    
	
	//Update an existing role
	@PutMapping("/role/{id}")
    public ResponseEntity<RolesEO> updateRole(@PathVariable String id, @Valid @RequestBody RolesEO role) {
        RolesEO updatedRole = roleService.updateRole(id, role);
        return ResponseEntity.ok(updatedRole);
    }
    
	
	//Delete a role by id
    @DeleteMapping("/roles/{id}")
    public ResponseEntity<Void> deleteRoleById(@PathVariable String id) {
    	if(roleService.findById(id) == null) {
			return ResponseEntity.notFound().build();
		}
		roleService.deleteById(id);
		return ResponseEntity.noContent().build();
    }
    
    // Employee operations
    
    @GetMapping("/employees")
    public ResponseEntity<List<EmployeesEO>> getAllEmployees() {
		List<EmployeesEO> employees = employeeService.getAllEmployees();
		return ResponseEntity.ok(employees);
	}
    
   
   
    
    
    @PostMapping("/employee/add")
	public ResponseEntity<EmployeesEO> createEmployee(@Valid @RequestBody EmployeesEO employee) {
		EmployeesEO createdEmployee = employeeService.createEmployee(employee);
		if (createdEmployee == null) {
			return ResponseEntity.status(HttpStatus.SC_BAD_REQUEST).build();
		}
		return ResponseEntity.ok(createdEmployee);
	}
	
	@PutMapping("/employee/{employeeId}")
	public ResponseEntity<EmployeesEO> updateEmployee(@PathVariable String employeeId, @Valid @RequestBody EmployeesEO employee) {
		EmployeesEO updatedEmployee = employeeService.updateEmployee(employeeId, employee);
		return ResponseEntity.ok(updatedEmployee);
	}
	
	@DeleteMapping("/employee/{id}")
	public ResponseEntity<Void> deleteEmployeeById(@PathVariable String id) {
		if(employeeService.findById(id) == null) {
			return ResponseEntity.notFound().build();
		}
		employeeService.deleteById(id);
		return ResponseEntity.noContent().build();
	}
	
	@GetMapping("/employee/email/{email}")
	public ResponseEntity<EmployeesEO> getEmployeeByEmail(@PathVariable String email) {
		Optional<EmployeesEO> employee = employeeService.findByEmail(email);
		return employee.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}
	
	@GetMapping("/employee/id/{id}")
	public ResponseEntity<EmployeesEO> getEmployeebyId(@PathVariable String id) {
		EmployeesEO employee = employeeService.findById(id);
		if (employee == null) {
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(employee);
	}

	@GetMapping("/employee/employeeId/{employeeId}")
	public ResponseEntity<EmployeesEO> getEmployeeByEmployeeId(@PathVariable String employeeId) {
		Optional<EmployeesEO> employee = employeeService.findByEmployeeId(employeeId);
		return employee.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}
    
	
}
