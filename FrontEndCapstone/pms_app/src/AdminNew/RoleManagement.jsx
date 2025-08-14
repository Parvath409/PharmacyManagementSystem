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
  Snackbar,
  Alert
} from '@mui/material';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon, 
  Add as AddIcon 
} from '@mui/icons-material';
import axios from 'axios';

function RoleManagement() {
  const [roles, setRoles] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentRole, setCurrentRole] = useState({
    id: '',
    name: '',
    description: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' // 'success', 'error', 'warning', 'info'
  });

  // Base URL for API calls
  const BASE_URL = 'http://localhost:9090/Admin-Mirco-Service/admin';

  useEffect(() => {
    fetchRoles();
  }, []);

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

  const handleOpenDialog = (role = null) => {
    if (role) {
      setCurrentRole({
        id: role.id,
        name: role.name,
        description: role.description
      });
      setIsEditing(true);
    } else {
      setCurrentRole({
        id: '',
        name: '',
        description: ''
      });
      setIsEditing(false);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentRole({
      id: '',
      name: '',
      description: ''
    });
  };

  const handleSaveRole = async () => {
    try {
      // Validate role name
      if (!currentRole.name) {
        setSnackbar({
          open: true,
          message: 'Role name is required',
          severity: 'error'
        });
        return;
      }

      if (isEditing) {
        // When editing, only update the description while keeping the original role name
        const roleData = {
          name: currentRole.name, // Keep original name
          description: currentRole.description // Update description
        };
        // Update existing role
        await axios.put(`${BASE_URL}/role/${currentRole.id}`, roleData);
        setSnackbar({
          open: true,
          message: `Role "${currentRole.name}" has been successfully updated.`,
          severity: 'success'
        });
      } else {
        // For new roles, include both name and description
        const roleData = {
          name: currentRole.name,
          description: currentRole.description
        };
        // Add new role
        await axios.post(`${BASE_URL}/role/add`, roleData);
        setSnackbar({
          open: true,
          message: `Role "${currentRole.name}" has been successfully added.`,
          severity: 'success'
        });
      }

      fetchRoles();
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save role', error);
      setSnackbar({
        open: true,
        message: `Failed to save role: ${error.response?.data?.message || 'Unknown error occurred'}`,
        severity: 'error'
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleDeleteRole = async (id, roleName) => {
    try {
      // First, check if this role is assigned to any users
      const response = await axios.get(`${BASE_URL}/employees`);
      const employees = response.data;
      
      // Check if any employee has this role assigned
      const roleInUse = employees.some(employee => employee.roleName === roleName);
      
      if (roleInUse) {
        setSnackbar({
          open: true,
          message: `Cannot delete role "${roleName}" because it is assigned to one or more users. Please reassign users before deleting this role.`,
          severity: 'error'
        });
        return;
      }
      
      // If not in use, proceed with deletion
      await axios.delete(`${BASE_URL}/roles/${id}`);
      fetchRoles();
      setSnackbar({
        open: true,
        message: `Role "${roleName}" has been successfully deleted.`,
        severity: 'success'
      });
    } catch (error) {
      console.error('Failed to delete role', error);
      setSnackbar({
        open: true,
        message: `Failed to delete role: ${error.response?.data?.message || 'Unknown error occurred'}`,
        severity: 'error'
      });
    }
  };

  return (
    <Box sx={{ p: 3, mt: -3 , ml: -30}}>
      <Typography variant="h4" gutterBottom>
        Role Management
      </Typography>
      
      <Button 
        variant="contained" 
        startIcon={<AddIcon />} 
        onClick={() => handleOpenDialog()}
        sx={{ mb: 2 }}
      >
        Add New Role
      </Button>

      <TableContainer component={Paper} sx={{ width: "800px" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Role Name</TableCell>
              <TableCell>Role Description</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {roles.map((role) => (
              <TableRow key={role.id}>
                <TableCell>{role.name}</TableCell>
                <TableCell>{role.description}</TableCell>
                <TableCell>
                  <IconButton 
                    color="primary" 
                    onClick={() => handleOpenDialog(role)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton 
                    color="error" 
                    onClick={() => handleDeleteRole(role.id, role.name)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {isEditing ? 'Edit Role' : 'Add New Role'}
        </DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Role Name"
            fullWidth
            required
            value={currentRole.name}
            onChange={(e) => setCurrentRole({
              ...currentRole, 
              name: e.target.value
            })}
            error={!currentRole.name}
            helperText={!currentRole.name ? 'Role name is required' : (isEditing ? 'Role name cannot be edited' : '')}
            disabled={isEditing}
          />
          <TextField
            margin="dense"
            label="Role Description"
            fullWidth
            multiline
            rows={3}
            value={currentRole.description}
            onChange={(e) => setCurrentRole({
              ...currentRole, 
              description: e.target.value
            })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={handleSaveRole} 
            color="primary"
            disabled={!currentRole.name}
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

export default RoleManagement;