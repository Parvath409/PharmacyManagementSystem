import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Chip,
  IconButton,
  MenuItem,
  TablePagination,
  InputAdornment,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
  Avatar
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import axios from 'axios';

function InventoryManagement() {
  // Corrected state declaration
  const [medicines, setMedicines] = useState([]);
  const [filteredMedicines, setFilteredMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStockStatus, setFilterStockStatus] = useState('');

  // Dialog States
  const [openMedicineDialog, setOpenMedicineDialog] = useState(false);
  const [openBatchDialog, setOpenBatchDialog] = useState(false);

  // Pagination States
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Current Medicine and Batch State
  const [currentMedicine, setCurrentMedicine] = useState({
    id: null,
    image: '',
    medicine: {
      name: '',
      description: '',
      category: '',
      manufacturer: '',
      price: '',
      addedAt: new Date()
    },
    batches: [],
    totalStock: 0,
    minimumStockLevel: 0,
    maximumStockLevel: 0,
    reorderPoint: 0,
    stockStatus: '',
    lastUpdated: new Date()
  });

  const [currentBatch, setCurrentBatch] = useState({
    batchNo: '',
    quantity: 0,
    manufactureDate: '',
    expiryDate: '',
    purchasePrice: '',
    status: 'Active'
  });

  // Base URL
  const BASE_URL = 'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/medicines';

  // Fetch Medicines
  const fetchMedicines = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/all`);
      setMedicines(response.data);
      applyFilters(response.data);
    } catch (error) {
      console.error('Failed to fetch medicines', error);
    }
  };

  // Apply Filters
  const applyFilters = (medicineList) => {
    let filtered = medicineList;

    if (searchTerm) {
      filtered = filtered.filter(med =>
        med.medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        med.medicine.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        med.medicine.manufacturer.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterCategory) {
      filtered = filtered.filter(med =>
        med.medicine.category === filterCategory
      );
    }

    if (filterStockStatus) {
      filtered = filtered.filter(med =>
        med.stockStatus === filterStockStatus
      );
    }

    setFilteredMedicines(filtered);
    setPage(0);
  };

  // Unique Categories
  const uniqueCategories = [
    ...new Set(medicines.map(med => med.medicine.category))
  ];

  // Lifecycle
  useEffect(() => {
    fetchMedicines();
  }, []);

  // Open Medicine Dialog
  const handleOpenMedicineDialog = (medicine = null) => {
    if (medicine) {
      setCurrentMedicine(medicine);
    } else {
      setCurrentMedicine({
        id: null,
        image: '',
        medicine: {
          name: '',
          description: '',
          category: '',
          manufacturer: '',
          price: '',
          addedAt: new Date()
        },
        batches: [],
        totalStock: 0,
        minimumStockLevel: 0,
        maximumStockLevel: 0,
        reorderPoint: 0,
        stockStatus: '',
        lastUpdated: new Date()
      });
    }
    setOpenMedicineDialog(true);
  };

  // Save Medicine
  const handleSaveMedicine = async () => {
    try {
      if (!currentMedicine.medicine.name || !currentMedicine.medicine.category) {
        alert('Please fill in required fields');
        return;
      }

      // Log the image data to make sure it's included
      console.log("Current medicine image length:", currentMedicine.image ? currentMedicine.image.length : 0);

      // Create a proper payload with all necessary fields
      const medicinePayload = {
        ...currentMedicine
      };

      console.log("Saving medicine with payload:", medicinePayload);

      if (currentMedicine.id) {
        console.log(`Sending PUT request to ${BASE_URL}/update/${currentMedicine.id}`);
        const response = await axios.put(
          `${BASE_URL}/update/${currentMedicine.id}`, 
          medicinePayload,
          { headers: { 'Content-Type': 'application/json' }}
        );
        console.log("Update response:", response.data);
      } else {
        console.log(`Sending POST request to ${BASE_URL}/add`);
        const response = await axios.post(
          `${BASE_URL}/add`, 
          medicinePayload,
          { headers: { 'Content-Type': 'application/json' }}
        );
        console.log("Add response:", response.data);
      }

      fetchMedicines();
      setOpenMedicineDialog(false);
    } catch (error) {
      console.error('Failed to save medicine', error.response ? error.response.data : error.message);
      alert(`Failed to save medicine: ${error.response ? JSON.stringify(error.response.data) : error.message}`);
    }
  };

  // Delete Medicine
  const handleDeleteMedicine = async (id) => {
    try {
      await axios.delete(`${BASE_URL}/${id}`);
      fetchMedicines();
    } catch (error) {
      console.error('Failed to delete medicine', error);
    }
  };

  // Handle Image Upload and convert to Base64
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      console.log("Image loaded, size:", reader.result.length);
      setCurrentMedicine(prev => {
        const updated = {
          ...prev,
          image: reader.result // Set the image as Base64 string
        };
        console.log("Updated medicine with image:", updated);
        return updated;
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <Box sx={{ p: 3, mt: -3, ml: -30 }}>
      <Typography variant="h4" gutterBottom>
        Inventory Management
      </Typography>

      {/* Filters and Actions */}
      <Box sx={{
        display: 'flex',
        gap: 2,
        mb: 2,
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        {/* Search */}
        <TextField
          variant="outlined"
          placeholder="Search Medicines"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            // Apply filters on medicines array, but with updated searchTerm
            applyFilters(medicines);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ flexGrow: 1, maxWidth: 300 }}
        />

        {/* Category Filter */}
        <FormControl variant="outlined" sx={{ minWidth: 200 }}>
          <InputLabel>Category</InputLabel>
          <Select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              applyFilters(medicines);
            }}
            label="Category"
          >
            <MenuItem value="">All Categories</MenuItem>
            {uniqueCategories.map(category => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Stock Status Filter */}
        <FormControl variant="outlined" sx={{ minWidth: 200 }}>
          <InputLabel>Stock Status</InputLabel>
          <Select
            value={filterStockStatus}
            onChange={(e) => {
              setFilterStockStatus(e.target.value);
              applyFilters(medicines);
            }}
            label="Stock Status"
          >
            <MenuItem value="">All Statuses</MenuItem>
            <MenuItem value="Low">Low Stock</MenuItem>
            <MenuItem value="Adequate">Adequate</MenuItem>
            <MenuItem value="OutofStock">Out of Stock</MenuItem>
          </Select>
        </FormControl>

        {/* Action Buttons */}
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpenMedicineDialog()}
        >
          Add Medicine
        </Button>
      </Box>

      {/* Medicines Table */}
       <TableContainer component={Paper}>
         <Table>
           <TableHead>
             <TableRow>
              <TableCell>Image</TableCell>
              <TableCell>Medicine Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Manufacturer</TableCell>
              <TableCell>Total Stock</TableCell>
              <TableCell>Stock Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredMedicines
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((medicine) => (
                <TableRow key={medicine.id}>
                  <TableCell>
                    {medicine.image ? (
                      <Avatar
                        variant="rounded"
                        src={medicine.image}
                        alt={medicine.medicine.name}
                        sx={{ width: 56, height: 56 }}
                      />
                    ) : (
                      <Avatar variant="rounded" sx={{ width: 56, height: 56 }}>
                        {medicine.medicine.name?.charAt(0) || '?'}
                      </Avatar>
                    )}
                  </TableCell>
                  <TableCell>{medicine.medicine.name}</TableCell>
                  <TableCell>{medicine.medicine.category}</TableCell>
                  <TableCell>{medicine.medicine.manufacturer}</TableCell>
                  <TableCell>{medicine.totalStock}</TableCell>
                  <TableCell>
                    <Chip
                      label={medicine.stockStatus}
                      color={
                        medicine.stockStatus === 'Low Stock'
                          ? 'warning'
                          : medicine.stockStatus === 'Out of Stock'
                            ? 'error'
                            : 'success'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      onClick={() => handleOpenMedicineDialog(medicine)}
                    >
                      <EditIcon />
                    </IconButton>
                    {/*
                    <IconButton
                      color="error"
                      onClick={() => handleDeleteMedicine(medicine.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                    */}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
       <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredMedicines.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(event, newPage) => setPage(newPage)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
        />
      </TableContainer>

      {/* Medicine Dialog */}
      <Dialog
        open={openMedicineDialog}
        onClose={() => setOpenMedicineDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          {currentMedicine.id ? 'Edit Medicine' : 'Add New Medicine'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            {/* Medicine Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Medicine Details
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Medicine Name"
                value={currentMedicine.medicine.name}
                onChange={(e) =>
                  setCurrentMedicine((prev) => ({
                    ...prev,
                    medicine: {
                      ...prev.medicine,
                      name: e.target.value
                    }
                  }))
                }
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Category"
                value={currentMedicine.medicine.category}
                onChange={(e) =>
                  setCurrentMedicine((prev) => ({
                    ...prev,
                    medicine: {
                      ...prev.medicine,
                      category: e.target.value
                    }
                  }))
                }
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Description"
                value={currentMedicine.medicine.description}
                onChange={(e) =>
                  setCurrentMedicine((prev) => ({
                    ...prev,
                    medicine: {
                      ...prev.medicine,
                      description: e.target.value
                    }
                  }))
                }
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Manufacturer"
                value={currentMedicine.medicine.manufacturer}
                onChange={(e) =>
                  setCurrentMedicine((prev) => ({
                    ...prev,
                    medicine: {
                      ...prev.medicine,
                      manufacturer: e.target.value
                    }
                  }))
                }
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Price"
                type="number"
                value={currentMedicine.medicine.price}
                onChange={(e) =>
                  setCurrentMedicine((prev) => ({
                    ...prev,
                    medicine: {
                      ...prev.medicine,
                      price: e.target.value
                    }
                  }))
                }
                required
              />
            </Grid>

            {/* Medicine Image Upload */}
            <Grid item xs={6} alignItems="center" display="flex" flexDirection="column">
              <Typography variant="subtitle1" gutterBottom>
                Medicine Image
              </Typography>
              {currentMedicine.image ? (
                <Avatar
                  variant="rounded"
                  src={currentMedicine.image}
                  alt={currentMedicine.medicine.name}
                  sx={{ width: 120, height: 120, mb: 1 }}
                />
              ) : (
                <Avatar variant="rounded" sx={{ width: 120, height: 120, mb: 1, bgcolor: 'grey.300' }}>
                  No Image
                </Avatar>
              )}
              <Button variant="outlined" component="label">
                Upload Image
                <input
                  hidden
                  accept="image/*"
                  type="file"
                  onChange={handleImageUpload}
                />
              </Button>
            </Grid>

            {/* Stock Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Stock Details
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Total Stock"
                type="number"
                value={currentMedicine.totalStock}
                onChange={(e) =>
                  setCurrentMedicine((prev) => ({
                    ...prev,
                    totalStock: parseInt(e.target.value)
                  }))
                }
                required
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Minimum Stock Level"
                type="number"
                value={currentMedicine.minimumStockLevel}
                onChange={(e) =>
                  setCurrentMedicine((prev) => ({
                    ...prev,
                    minimumStockLevel: parseInt(e.target.value)
                  }))
                }
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Maximum Stock Level"
                type="number"
                value={currentMedicine.maximumStockLevel}
                onChange={(e) =>
                  setCurrentMedicine((prev) => ({
                    ...prev,
                    maximumStockLevel: parseInt(e.target.value)
                  }))
                }
              />
            </Grid>

            {/* Batches */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Batches
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => setOpenBatchDialog(true)}
                  sx={{ ml: 2 }}
                >
                  Add Batch
                </Button>
              </Typography>
              {currentMedicine.batches.length > 0 ? (
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Batch No</TableCell>
                        <TableCell>Quantity</TableCell>
                        <TableCell>Manufacture Date</TableCell>
                        <TableCell>Expiry Date</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {currentMedicine.batches.map((batch, index) => (
                        <TableRow key={index}>
                          <TableCell>{batch.batchNo}</TableCell>
                          <TableCell>{batch.quantity}</TableCell>
                          <TableCell>{batch.manufactureDate}</TableCell>
                          <TableCell>{batch.expiryDate}</TableCell>
                          <TableCell>{batch.status}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No batches added
                </Typography>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenMedicineDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveMedicine}
            color="primary"
            variant="contained"
          >
            Save Medicine
          </Button>
        </DialogActions>
      </Dialog>

      {/* Batch Dialog */}
      <Dialog
        open={openBatchDialog}
        onClose={() => setOpenBatchDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Add New Batch</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Batch Number"
                value={currentBatch.batchNo}
                onChange={(e) =>
                  setCurrentBatch((prev) => ({
                    ...prev,
                    batchNo: e.target.value
                  }))
                }
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Quantity"
                type="number"
                value={currentBatch.quantity}
                onChange={(e) =>
                  setCurrentBatch((prev) => ({
                    ...prev,
                    quantity: parseInt(e.target.value)
                  }))
                }
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Manufacture Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={currentBatch.manufactureDate}
                onChange={(e) =>
                  setCurrentBatch((prev) => ({
                    ...prev,
                    manufactureDate: e.target.value
                  }))
                }
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Expiry Date"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={currentBatch.expiryDate}
                onChange={(e) =>
                  setCurrentBatch((prev) => ({
                    ...prev,
                    expiryDate: e.target.value
                  }))
                }
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Purchase Price"
                type="number"
                value={currentBatch.purchasePrice}
                onChange={(e) =>
                  setCurrentBatch((prev) => ({
                    ...prev,
                    purchasePrice: e.target.value
                  }))
                }
                required
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Batch Status</InputLabel>
                <Select
                  value={currentBatch.status}
                  label="Batch Status"
                  onChange={(e) =>
                    setCurrentBatch((prev) => ({
                      ...prev,
                      status: e.target.value
                    }))
                  }
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Expired">Expired</MenuItem>
                  <MenuItem value="Recalled">Recalled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenBatchDialog(false)}>Cancel</Button>
          <Button
            onClick={() => {
              // Add batch to current medicine
              setCurrentMedicine((prev) => ({
                ...prev,
                batches: [...prev.batches, currentBatch]
              }));
              setOpenBatchDialog(false);
              // Reset currentBatch to defaults
              setCurrentBatch({
                batchNo: '',
                quantity: 0,
                manufactureDate: '',
                expiryDate: '',
                purchasePrice: '',
                status: 'Active'
              });
            }}
            color="primary"
            variant="contained"
          >
            Add Batch
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default InventoryManagement;
