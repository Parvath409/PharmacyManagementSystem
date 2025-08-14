import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Container,
  Card,
  CardContent,
  CardHeader,
  Chip,
  TablePagination,
  InputAdornment
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  PersonAdd as PersonAddIcon
} from '@mui/icons-material';
import axios from 'axios';

function RetailerManagement() {
  // State for retailers
  const [retailers, setRetailers] = useState([]);
  const [filteredRetailers, setFilteredRetailers] = useState([]);
  
  // Dialog and form states
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Current retailer state
  const [currentRetailer, setCurrentRetailer] = useState({
    name: '',
    contactPerson: '',
    phoneNumber: '',
    email: '',
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: ''
    },
    isActive: true,
    createdAt: null,
    updatedAt: null
  });

  // Pagination and search states
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState('');

  // Base URL
  const BASE_URL = 'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/retailers';

  // Fetch Retailers
  const fetchRetailers = async () => {
    try {
      const response = await axios.get(BASE_URL);
      setRetailers(response.data);
      setFilteredRetailers(response.data);
    } catch (error) {
      console.error('Failed to fetch retailers', error);
    }
  };

  // Initialize fetch
  useEffect(() => {
    fetchRetailers();
  }, []);

  // Handle Search
  const handleSearch = (term) => {
    setSearchTerm(term);
    const filtered = retailers.filter(
      (retailer) => 
        retailer.name.toLowerCase().includes(term.toLowerCase()) ||
        retailer.email.toLowerCase().includes(term.toLowerCase()) ||
        retailer.phoneNumber.includes(term)
    );
    setFilteredRetailers(filtered);
    setPage(0);
  };

  // Save Retailer (Create or Update)
  const handleSaveRetailer = async () => {
    try {
      const retailerData = {
        ...currentRetailer,
        createdAt: isEditing ? currentRetailer.createdAt : new Date(),
        updatedAt: new Date()
      };

      if (isEditing) {
        // Update existing retailer
        await axios.put(`${BASE_URL}/${currentRetailer.id}`, retailerData);
      } else {
        // Create new retailer
        await axios.post(BASE_URL, retailerData);
      }

      fetchRetailers();
      setOpenDialog(false);
      resetForm();
    } catch (error) {
      console.error('Failed to save retailer', error);
    }
  };

  // Delete Retailer
  const handleDeleteRetailer = async (id) => {
    try {
      await axios.delete(`${BASE_URL}/${id}`);
      fetchRetailers();
    } catch (error) {
      console.error('Failed to delete retailer', error);
    }
  };

  // Reset Form
  const resetForm = () => {
    setCurrentRetailer({
      name: '',
      contactPerson: '',
      phoneNumber: '',
      email: '',
      address: {
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: ''
      },
      isActive: true,
      createdAt: null,
      updatedAt: null
    });
    setIsEditing(false);
  };

  // Handle Input Change
  const handleInputChange = (e, field, isAddress = false) => {
    const value = e.target.value;
    
    if (isAddress) {
      setCurrentRetailer(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [field]: value
        }
      }));
    } else {
      setCurrentRetailer(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  return (
            <Box sx={{ p: 3, mt: -3, ml: -30 }}>

<Container maxWidth="xl" sx={{ py: 4 }}>
      <Card elevation={3}>
        <CardHeader
          title="Retailer Management"
          action={
        
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <TextField
                variant="outlined"
                size="small"
                placeholder="Search Retailers"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }}
              />
              <Button
                variant="contained"
                color="primary"
                startIcon={<PersonAddIcon />}
                onClick={() => {
                  resetForm();
                  setOpenDialog(true);
                }}
              >
                Add Retailer
              </Button>
            </Box>
          }
        />

        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Contact Person</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone Number</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRetailers
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((retailer) => (
                    <TableRow key={retailer.id}>
                      <TableCell>{retailer.name}</TableCell>
                      <TableCell>{retailer.contactPerson}</TableCell>
                      <TableCell>{retailer.email}</TableCell>
                      <TableCell>{retailer.phoneNumber}</TableCell>
                      <TableCell>
                        <Chip
                          label={retailer.isActive ? 'Active' : 'Inactive'}
                          color={retailer.isActive ? 'success' : 'error'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          color="primary"
                          onClick={() => {
                            setCurrentRetailer(retailer);
                            setIsEditing(true);
                            setOpenDialog(true);
                          }}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleDeleteRetailer(retailer.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredRetailers.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </CardContent>
      </Card>

      {/* Retailer Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {isEditing ? 'Edit Retailer' : 'Add New Retailer'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Retailer Name"
                value={currentRetailer.name}
                onChange={(e) => handleInputChange(e, 'name')}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Contact Person"
                value={currentRetailer.contactPerson}
                onChange={(e) => handleInputChange(e, 'contactPerson')}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={currentRetailer.phoneNumber}
                onChange={(e) => handleInputChange(e, 'phoneNumber')}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={currentRetailer.email}
                onChange={(e) => handleInputChange(e, 'email')}
                required
              />
            </Grid>
            
            {/* Address Fields */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
                Address Details
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Street"
                value={currentRetailer.address.street}
                onChange={(e) => handleInputChange(e, 'street', true)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="City"
                value={currentRetailer.address.city}
                onChange={(e) => handleInputChange(e, 'city', true)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="State"
                value={currentRetailer.address.state}
                onChange={(e) => handleInputChange(e, 'state', true)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Postal Code"
                value={currentRetailer.address.postalCode}
                onChange={(e) => handleInputChange(e, 'postalCode', true)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Country"
                value={currentRetailer.address.country}
                onChange={(e) => handleInputChange(e, 'country', true)}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleSaveRetailer} 
            color="primary" 
            variant="contained"
          >
            {isEditing ? 'Update Retailer' : 'Create Retailer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
    </Box>
  );
}

export default RetailerManagement;