package training.iqgateway.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import training.iqgateway.entities.EmployeesEO;
import training.iqgateway.entities.RolesEO;
import training.iqgateway.services.EmployeeService;
import training.iqgateway.services.RolesService;

import java.util.Collections;
import java.util.Optional;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AdminController.class)
public class AdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private RolesService roleService;

    @MockBean
    private EmployeeService employeeService;

    // Helper method to create a sample Role
    private RolesEO createSampleRole() {
        RolesEO role = new RolesEO();
        role.setId("role1");
        role.setName("ADMIN");
        role.setDescription("Administrator Role");
        return role;
    }

    // Helper method to create a sample Employee
    private EmployeesEO createSampleEmployee() {
        EmployeesEO employee = new EmployeesEO();
        employee.setId("emp1");
        employee.setEmployeeId("EMP001");
        employee.setFirstname("John");
        employee.setLastname("Doe");
        employee.setEmail("john.doe@example.com");
        employee.setPassword("password123");
        employee.setRoleName("ADMIN");
        return employee;
    }

    // Roles Tests
    @Test
    public void testFetchAllRoles() throws Exception {
        RolesEO role = createSampleRole();
        Mockito.when(roleService.findAllRoles()).thenReturn(Collections.singletonList(role));

        mockMvc.perform(get("/admin/roles")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name", is(role.getName())));
    }

    @Test
    public void testFetchRoleByName() throws Exception {
        RolesEO role = createSampleRole();
        Mockito.when(roleService.findByName("ADMIN")).thenReturn(Optional.of(role));

        mockMvc.perform(get("/admin/role/name/ADMIN")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is(role.getName())));
    }

    @Test
    public void testFetchRoleById() throws Exception {
        RolesEO role = createSampleRole();
        Mockito.when(roleService.findById("role1")).thenReturn(Optional.of(role));

        mockMvc.perform(get("/admin/role/id/role1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is(role.getName())));
    }

    @Test
    public void testCreateRole() throws Exception {
        RolesEO role = createSampleRole();
        Mockito.when(roleService.createRole(Mockito.any(RolesEO.class))).thenReturn(role);

        mockMvc.perform(post("/admin/role/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(role)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is(role.getName())));
    }

    @Test
    public void testUpdateRole() throws Exception {
        RolesEO role = createSampleRole();
        role.setDescription("Updated Description");
        Mockito.when(roleService.updateRole(Mockito.eq("role1"), Mockito.any(RolesEO.class))).thenReturn(role);

        mockMvc.perform(put("/admin/role/role1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(role)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.description", is("Updated Description")));
    }

    @Test
    public void testDeleteRole() throws Exception {
        RolesEO role = createSampleRole();
        Mockito.when(roleService.findById("role1")).thenReturn(Optional.of(role));
        Mockito.doNothing().when(roleService).deleteById("role1");

        mockMvc.perform(delete("/admin/roles/role1"))
                .andExpect(status().isNoContent());
    }

    // Employee Tests
    @Test
    public void testGetAllEmployees() throws Exception {
        EmployeesEO employee = createSampleEmployee();
        Mockito.when(employeeService.getAllEmployees()).thenReturn(Collections.singletonList(employee));

        mockMvc.perform(get("/admin/employees")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email", is(employee.getEmail())));
    }

    @Test
    public void testCreateEmployee() throws Exception {
        EmployeesEO employee = createSampleEmployee();
        Mockito.when(employeeService.createEmployee(Mockito.any(EmployeesEO.class))).thenReturn(employee);

        mockMvc.perform(post("/admin/employee/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(employee)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is(employee.getEmail())));
    }

    @Test
    public void testUpdateEmployee() throws Exception {
        EmployeesEO employee = createSampleEmployee();
        employee.setFirstname("Updated");
        Mockito.when(employeeService.updateEmployee(Mockito.eq("emp1"), Mockito.any(EmployeesEO.class))).thenReturn(employee);

        mockMvc.perform(put("/admin/employee/emp1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(employee)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstname", is("Updated")));
    }

//    @Test
//    public void testDeleteEmployee() throws Exception {
//        EmployeesEO employee = createSampleEmployee();
//        Mockito.when(employeeService.findById("emp1")).thenReturn(employee);
//        Mockito.doNothing().when(employeeService).deleteById("");
//
//        mockMvc.perform(delete("/admin/employee/emp1"))
//                .andExpect(status().isNoContent());
//    }

    @Test
    public void testGetEmployeeByEmail() throws Exception {
        EmployeesEO employee = createSampleEmployee();
        Mockito.when(employeeService.findByEmail("john.doe@example.com")).thenReturn(Optional.of(employee));

        mockMvc.perform(get("/admin/employee/email/john.doe@example.com")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is(employee.getEmail())));
    }

    @Test
    public void testGetEmployeeById() throws Exception {
        EmployeesEO employee = createSampleEmployee();
        Mockito.when(employeeService.findById("emp1")).thenReturn(employee);

        mockMvc.perform(get("/admin/employee/id/emp1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is(employee.getEmail())));
    }

    @Test
    public void testGetEmployeeByEmployeeId() throws Exception {
        EmployeesEO employee = createSampleEmployee();
        Mockito.when(employeeService.findByEmployeeId("EMP001")).thenReturn(Optional.of(employee));

        mockMvc.perform(get("/admin/employee/employeeId/EMP001")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeId", is(employee.getEmployeeId())));
    }
}
