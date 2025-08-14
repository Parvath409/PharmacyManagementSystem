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
  Divider,
  Autocomplete
} from '@mui/material';
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import axios from 'axios';

function PharmacyDashboard() {
  const [statistics, setStatistics] = useState({
    totalMedicines: 0,
    lowStockMedicines: 0,
  });
  const [medicines, setMedicines] = useState([]);
  const [filteredMedicines, setFilteredMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState(null); // change to null for Autocomplete
  const [filterStockStatus, setFilterStockStatus] = useState('');
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);

  const [stockStatusCounts, setStockStatusCounts] = useState({
    Adequate: 0,
    Low: 0,
    OutofStock: 0,
  });

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const BASE_URL = 'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/medicines';

  const fetchData = async () => {
    try {
      const countResponse = await axios.get(`${BASE_URL}/count`);
      const lowStockResponse = await axios.get(`${BASE_URL}/low-stock`);
      const allMedicinesResponse = await axios.get(`${BASE_URL}/all`);
      setStatistics({
        totalMedicines: countResponse.data,
        lowStockMedicines: lowStockResponse.data.length,
      });
      setMedicines(allMedicinesResponse.data);
      setFilteredMedicines(allMedicinesResponse.data);
    } catch (error) {
      console.error('Failed to fetch data', error);
    }
  };

  //const uniqueCategories = [...new Set(medicines.map(m => m.medicine.category))].filter(Boolean);
const uniqueCategories = [...new Set(medicines.map(m => m.medicine?.category).filter(Boolean))];

  useEffect(() => {
    const counts = { Adequate: 0, Low: 0, OutofStock: 0 };
    medicines.forEach(med => {
      if (counts.hasOwnProperty(med.stockStatus)) {
        counts[med.stockStatus]++;
      }
    });
    setStockStatusCounts(counts);
  }, [medicines]);

  const applyFilters = () => {
    let filtered = medicines;
    if (searchTerm) {
      filtered = filtered.filter((med) =>
        med.medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        med.medicine.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterCategory) {
      // filterCategory is now the string selected or null
      filtered = filtered.filter(med => med.medicine.category === filterCategory);
    }
    if (filterStockStatus) {
      filtered = filtered.filter(med => med.stockStatus === filterStockStatus);
    }
    setFilteredMedicines(filtered);
    setPage(0);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilterCategory(null);
    setFilterStockStatus('');
    setFilteredMedicines(medicines);
    setPage(0);
  };

  const handleSearchChange = (e) => setSearchTerm(e.target.value);
  // category handled by Autocomplete onChange below
  const handleStockStatusChange = (e) => setFilterStockStatus(e.target.value);

  useEffect(() => { applyFilters(); }, [searchTerm, filterCategory, filterStockStatus, medicines]);
  useEffect(() => { fetchData(); }, []);

  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleViewDetails = (medicine) => {
    setSelectedMedicine(medicine);
    setOpenDetailDialog(true);
  };

  const MedicineDetailsDialog = () => {
    if (!selectedMedicine) return null;
    const { medicine, batches, ...medicineDetails } = selectedMedicine;
    return (
      <Dialog
        open={openDetailDialog}
        onClose={() => setOpenDetailDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Medicine Details: {medicine.name}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            {/* Medicine Info */}
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>Medicine Details</Typography>
              <Divider sx={{ mb: 1 }} />
              <Box sx={{ fontSize: 14 }}>
                <div><strong>Name:</strong> {medicine.name}</div>
                <div><strong>Description:</strong> {medicine.description}</div>
                <div><strong>Category:</strong> {medicine.category}</div>
                <div><strong>Manufacturer:</strong> {medicine.manufacturer}</div>
                <div><strong>Price:</strong> ₹{medicine.price}</div>
                <div><strong>Added On:</strong> {new Date(medicine.addedAt).toLocaleDateString()}</div>
              </Box>
            </Grid>
            {/* Stock Info */}
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>Stock Details</Typography>
              <Divider sx={{ mb: 1 }} />
              <Box sx={{ fontSize: 14 }}>
                <div><strong>Total Stock:</strong> {medicineDetails.totalStock}</div>
                <div><strong>Min Level:</strong> {medicineDetails.minimumStockLevel}</div>
                <div><strong>Max Level:</strong> {medicineDetails.maximumStockLevel}</div>
                <div><strong>Reorder Point:</strong> {medicineDetails.reorderPoint}</div>
                <div>
                  <strong>Stock Status:</strong>{' '}
                  <Chip
                    label={medicineDetails.stockStatus}
                    color={
                      medicineDetails.stockStatus === 'Low' ? 'warning'
                        : medicineDetails.stockStatus === 'OutofStock' ? 'error'
                        : 'success'
                    }
                    size="small"
                    sx={{ ml: 1 }}
                  />
                </div>
                <div><strong>Last Updated:</strong> {new Date(medicineDetails.lastUpdated).toLocaleString()}</div>
              </Box>
            </Grid>
            {/* Batch Info */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>Batch Information</Typography>
              <Divider sx={{ mb: 1 }} />
              <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 300 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Batch Number</strong></TableCell>
                      <TableCell><strong>Quantity</strong></TableCell>
                      <TableCell><strong>Manufacture Date</strong></TableCell>
                      <TableCell><strong>Expiry Date</strong></TableCell>
                      <TableCell><strong>Purchase Price</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {batches.map((batch, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{batch.batchNo}</TableCell>
                        <TableCell>{batch.quantity}</TableCell>
                        <TableCell>{new Date(batch.manufactureDate).toLocaleDateString()}</TableCell>
                        <TableCell>{new Date(batch.expiryDate).toLocaleDateString()}</TableCell>
                        <TableCell>₹{batch.purchasePrice}</TableCell>
                        <TableCell>
                          <Chip
                            label={batch.status}
                            color={batch.status === 'Active' ? 'success' : 'error'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                    {batches.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ fontStyle: 'italic' }}>
                          No batches available
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDetailDialog(false)} color="primary" variant="outlined" size="small">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  return (
    <Box sx={{ p: 3, mt: -3, ml: -30 }}>
      <Typography variant="h4" gutterBottom>
        Pharmacy Dashboard
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {/* Total Medicines */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={3} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="overline" color="text.secondary">
              Total Medicines
            </Typography>
            <Typography variant="h5" color="primary" fontWeight="bold">
              {statistics.totalMedicines}
            </Typography>
          </Paper>
        </Grid>
        {/* Adequate */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={3} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="overline" color="text.secondary">
              Adequate Stock
            </Typography>
            <Typography variant="h5" color="success.main" fontWeight="bold">
              {stockStatusCounts['Adequate']}
            </Typography>
          </Paper>
        </Grid>
        {/* Low Stock */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={3} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="overline" color="text.secondary">
              Low Stock
            </Typography>
            <Typography variant="h5" color="warning.main" fontWeight="bold">
              {stockStatusCounts['Low']}
            </Typography>
          </Paper>
        </Grid>
        {/* Out of Stock */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={3} sx={{ p: 2, textAlign: 'center', bgcolor: '#ffebee' }}>
            <Typography variant="overline" color="text.secondary">
              Out of Stock
            </Typography>
            <Typography variant="h5" color="error" fontWeight="bold">
              {stockStatusCounts['OutofStock']}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters and Search */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3, alignItems: 'center' }}>
        <TextField
          variant="outlined"
          placeholder="Search Medicines"
          value={searchTerm}
          onChange={handleSearchChange}
          size="small"
          InputProps={{
            startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>),
          }}
          sx={{ flexGrow: 1, maxWidth: 300 }}
        />
        <Autocomplete
          id="category-autocomplete"
          options={uniqueCategories}
          value={filterCategory}
          onChange={(_, newValue) => setFilterCategory(newValue)}
          sx={{ width: 180 }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Category"
              size="small"
              variant="outlined"
            />
          )}
          clearOnEscape
        />
        <FormControl variant="outlined" size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Stock Status</InputLabel>
          <Select
            value={filterStockStatus}
            onChange={handleStockStatusChange}
            label="Stock Status"
          >
            <MenuItem value="">All Statuses</MenuItem>
            <MenuItem value="Adequate">Adequate</MenuItem>
            <MenuItem value="Low">Low Stock</MenuItem>
            <MenuItem value="OutofStock">Out of Stock</MenuItem>
          </Select>
        </FormControl>
        <Button
          variant="outlined"
          color="secondary"
          onClick={resetFilters}
          sx={{ whiteSpace: 'nowrap' }}
        >
          Reset Filters
        </Button>
      </Box>

      {/* Medicines Table */}
      <TableContainer component={Paper} sx={{ maxHeight: '550px' }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell>Medicine Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Total Stock</TableCell>
              <TableCell>Stock Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredMedicines.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ fontStyle: 'italic' }}>
                  No medicines found.
                </TableCell>
              </TableRow>
            )}
            {filteredMedicines
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((medicine) => (
                <TableRow key={medicine.id}>
                  <TableCell>{medicine.medicine.name}</TableCell>
                  <TableCell>{medicine.medicine.category}</TableCell>
                  <TableCell>{medicine.totalStock}</TableCell>
                  <TableCell>
                    <Chip
                      label={medicine.stockStatus}
                      color={
                        medicine.stockStatus === 'Low' ? 'warning'
                          : medicine.stockStatus === 'OutofStock' ? 'error'
                          : 'success'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="View Details">
                      <IconButton
                        color="primary"
                        size="small"
                        onClick={() => handleViewDetails(medicine)}
                      >
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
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
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{
            '.MuiTablePagination-toolbar': {
              minHeight: 36,
              px: 2,
            },
          }}
          labelRowsPerPage="Rows per page:"
        />
      </TableContainer>
      {/* Details Dialog */}
      <MedicineDetailsDialog />
    </Box>
  );
}

export default PharmacyDashboard;
