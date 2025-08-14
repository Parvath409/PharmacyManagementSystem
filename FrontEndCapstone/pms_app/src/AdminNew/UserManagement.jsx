import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  MenuItem,
  TablePagination,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon
} from '@mui/icons-material';
import axios from 'axios';

function UserManagement() {
  // State for employees and pagination
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [roles, setRoles] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  
  // Pagination states
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [currentEmployee, setCurrentEmployee] = useState({
    id: '',
    employeeId: '',
    firstname: '',
    lastname: '',
    password: '',
    email: '',
    roleName: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' // 'success', 'error', 'warning', 'info'
  });

  // Base URL for API calls
  const BASE_URL = 'http://localhost:9090/Admin-Mirco-Service/admin';

  useEffect(() => {
    fetchEmployees();
    fetchRoles();
  }, []);

  // Fetch and filter employees
  const fetchEmployees = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/employees`);
      setEmployees(response.data);
      setFilteredEmployees(response.data);
    } catch (error) {
      console.error('Failed to fetch employees', error);
      setSnackbar({
        open: true,
        message: 'Failed to load employees. Please refresh the page.',
        severity: 'error'
      });
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/roles`);
      setRoles(response.data);
    } catch (error) {
      console.error('Failed to fetch roles', error);
      setSnackbar({
        open: true,
        message: 'Failed to load roles. Please refresh the page.',
        severity: 'error'
      });
    }
  };

  // Pagination Handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Validation and other methods remain the same as in previous implementation
  const validateForm = () => {
    const newErrors = {};
    if (!currentEmployee.firstname) {
      newErrors.firstname = 'First name is required';
    }
    if (!currentEmployee.lastname) {
      newErrors.lastname = 'Last name is required';
    }
    if (!currentEmployee.email) {
      newErrors.email = 'Email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(currentEmployee.email)) {
        newErrors.email = 'Invalid email format';
      }
    }
    if (!isEditing && !currentEmployee.password) {
      newErrors.password = 'Password is required';
    }
    if (!currentEmployee.roleName) {
      newErrors.roleName = 'Role name is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenDialog = (employee = null) => {
    if (employee) {
      setCurrentEmployee({
        id: employee.id,
        employeeId: employee.employeeId,
        firstname: employee.firstname,
        lastname: employee.lastname,
        password: employee.password, 
        email: employee.email,
        roleName: employee.roleName
      });
      setIsEditing(true);
    } else {
      setCurrentEmployee({
        id: '',
        employeeId: '', 
        firstname: '',
        lastname: '',
        password: '',
        email: '',
        roleName: ''
      });
      setIsEditing(false);
    }
    setErrors({});
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentEmployee({
      id: '',
      employeeId: '',
      firstname: '',
      lastname: '',
      password: '',
      email: '',
      roleName: ''
    });
    setErrors({});
  };

  const handleSaveEmployee = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const employeeData = {
        ...(isEditing && { employeeId: currentEmployee.employeeId }),
        firstname: currentEmployee.firstname,
        lastname: currentEmployee.lastname,
        email: currentEmployee.email,
        roleName: currentEmployee.roleName,
        ...((!isEditing || currentEmployee.password) && { 
          password: currentEmployee.password 
        })
      };

      if (isEditing) {
        await axios.put(`${BASE_URL}/employee/${currentEmployee.employeeId}`, employeeData);
        setSnackbar({
          open: true,
          message: `Employee ${currentEmployee.firstname} ${currentEmployee.lastname} has been successfully updated.`,
          severity: 'success'
        });
      } else {
        await axios.post(`${BASE_URL}/employee/add`, employeeData);
        setSnackbar({
          open: true,
          message: `Employee ${currentEmployee.firstname} ${currentEmployee.lastname} has been successfully added.`,
          severity: 'success'
        });
      }

      fetchEmployees();
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save employee', error);
      
      if (error.response) {
        const errorMessage = error.response.data.message || 'Failed to save employee';
        setSnackbar({
          open: true,
          message: errorMessage,
          severity: 'error'
        });
      } else {
        setSnackbar({
          open: true,
          message: 'Failed to save employee. Please try again.',
          severity: 'error'
        });
      }
    }
  };

  const handleDeleteEmployee = async (id, employeeName) => {
    try {
      await axios.delete(`${BASE_URL}/employee/${id}`);
      fetchEmployees();
      setSnackbar({
        open: true,
        message: `Employee ${employeeName} has been successfully deleted.`,
        severity: 'success'
      });
    } catch (error) {
      console.error('Failed to delete employee', error);
      setSnackbar({
        open: true,
        message: `Failed to delete employee: ${error.response?.data?.message || 'Unknown error occurred'}`,
        severity: 'error'
      });
    }
  };

  // Pagination logic
  const paginatedEmployees = filteredEmployees.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ p: 3, mt: -3 , ml: -30}}>
      <Typography variant="h4" gutterBottom>
        User Management
      </Typography>
      
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={() => handleOpenDialog()}
        sx={{ mb: 2 }}
      >
        Add New Employee
      </Button>

      <TableContainer component={Paper} sx={{ width: "1000px" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Employee ID</TableCell>
              <TableCell>First Name</TableCell>
              <TableCell>Last Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role Name</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedEmployees.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell>{employee.employeeId}</TableCell>
                <TableCell>{employee.firstname}</TableCell>
                <TableCell>{employee.lastname}</TableCell>
                <TableCell>{employee.email}</TableCell>
                <TableCell>{employee.roleName}</TableCell>
                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => handleOpenDialog(employee)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => handleDeleteEmployee(employee.id, `${employee.firstname} ${employee.lastname}`)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredEmployees.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      {/* Dialog remains the same as in previous implementation */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {isEditing ? 'Edit Employee' : 'Add New Employee'}
        </DialogTitle>
        <DialogContent>
          {isEditing && (
            <TextField
              margin="dense"
              label="Employee ID"
              fullWidth
              value={currentEmployee.employeeId}
              disabled
            />
          )}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              margin="dense"
              label="First Name"
              fullWidth
              value={currentEmployee.firstname}
              onChange={(e) => setCurrentEmployee({
                ...currentEmployee,
                firstname: e.target.value
              })}
              required
              error={!!errors.firstname}
              helperText={errors.firstname}
            />
            <TextField
              margin="dense"
              label="Last Name"
              fullWidth
              value={currentEmployee.lastname}
              onChange={(e) => setCurrentEmployee({
                ...currentEmployee,
                lastname: e.target.value
              })}
              required
              error={!!errors.lastname}
              helperText={errors.lastname}
            />
          </Box>
          <TextField
            margin="dense"
            label="Email"
            type="email"
            fullWidth
            value={currentEmployee.email}
            onChange={(e) => setCurrentEmployee({
              ...currentEmployee,
              email: e.target.value
            })}
            required
            error={!!errors.email}
            helperText={errors.email}
          />
          <TextField
            margin="dense"
            label="Password"
            type="password"
            fullWidth
            value={currentEmployee.password}
            onChange={(e) => setCurrentEmployee({
              ...currentEmployee,
              password: e.target.value
            })}
            required={!isEditing}
            error={!!errors.password}
            helperText={errors.password}
          />
          <TextField
            select
            margin="dense"
            label="Role Name"
            fullWidth
            value={currentEmployee.roleName}
            onChange={(e) => setCurrentEmployee({
              ...currentEmployee,
              roleName: e.target.value
            })}
            required
            error={!!errors.roleName}
            helperText={errors.roleName}
          >
            {roles.map((role) => (
              <MenuItem key={role.id} value={role.name}>
                {role.name}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSaveEmployee}
            color="primary"
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={6000} 
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default UserManagement;