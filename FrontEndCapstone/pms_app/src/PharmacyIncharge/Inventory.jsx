
import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Grid,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CardMedia,
  TablePagination,
  TableSortLabel,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl
} from '@mui/material';
import { Visibility as ViewIcon } from '@mui/icons-material';
import Autocomplete from '@mui/material/Autocomplete';
import axios from 'axios';


const PharmacyInchargeInventoryView = () => {
  // State Management
  const [medicines, setMedicines] = useState([]);
  const [filteredMedicines, setFilteredMedicines] = useState([]);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [openViewMedicineDialog, setOpenViewMedicineDialog] = useState(false);

  // Pagination States
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Sorting States
  const [orderBy, setOrderBy] = useState('medicine.name');
  const [order, setOrder] = useState('asc');

  // Filter and Search States
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchCategory, setSearchCategory] = useState('');

  // Unique Categories
  const [uniqueCategories, setUniqueCategories] = useState([]);


  // Fetch Medicines
  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const response = await axios.get(
          'http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/medicines/all'
        );
        setMedicines(response.data);

        // Extract unique categories
        const categories = [...new Set(response.data.map(med => med.medicine.category))];
        setUniqueCategories(categories);
      } catch (error) {
        console.error('Error fetching medicines', error);
      }
    };
    fetchMedicines();
  }, []);


  // Filtering and Sorting Logic
  useEffect(() => {
    let result = medicines;

    // Filter by stock status
    if (filter !== 'All') {
      result = result.filter(med => {
        switch (filter) {
          case 'Low Stock':
            return med.totalStock < med.minimumStockLevel;
          case 'In Stock':
            return med.totalStock >= med.minimumStockLevel;
          case 'Out of Stock':
            return med.totalStock === 0;
          default:
            return true;
        }
      });
    }

    // Search by medicine name
    if (searchTerm) {
      result = result.filter(med => 
        med.medicine.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (searchCategory && searchCategory !== "All Categories") {
      result = result.filter(med => 
        med.medicine.category === searchCategory
      );
    }

    // Sorting
    result.sort((a, b) => {
      const isAsc = order === 'asc';
      // Simple handling for the dot notation (only for medicine.name or medicine.category)
      let aValue = orderBy.split('.').reduce((obj, key) => obj[key], a);
      let bValue = orderBy.split('.').reduce((obj, key) => obj[key], b);

      if(typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
        if (aValue < bValue) return isAsc ? -1 : 1;
        if (aValue > bValue) return isAsc ? 1 : -1;
        return 0;
      } else {
        return isAsc ? aValue - bValue : bValue - aValue;
      }
    });

    setFilteredMedicines(result);
  }, [filter, searchTerm, searchCategory, medicines, orderBy, order]);


  // Pagination Handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Sorting Handler
  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Calculate Inventory Status
  const calculateInventoryStatus = () => {
    const totalMedicines = medicines.length;
    const adequateStock = medicines.filter(
      med => med.totalStock >= med.minimumStockLevel
    ).length;
    const lowStock = medicines.filter(
      med => med.totalStock < med.minimumStockLevel && med.totalStock > 0
    ).length;
    const outOfStock = medicines.filter(
      med => med.totalStock === 0
    ).length;
    return { totalMedicines, adequateStock, lowStock, outOfStock };
  };

  // Render Inventory Statistics
  const renderInventoryStats = () => {
    const { totalMedicines, adequateStock, lowStock, outOfStock } = calculateInventoryStatus();
    return (
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Total Medicines</Typography>
              <Typography variant="h4">{totalMedicines}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Adequate Stock</Typography>
              <Typography variant="h4" color="success.main">
                {adequateStock}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Low Stock</Typography>
              <Typography variant="h4" color="warning.main">
                {lowStock}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Out of Stock</Typography>
              <Typography variant="h4" color="error.main">
                {outOfStock}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // Render Medicine Table with Autocomplete for Category
  const renderMedicineTable = () => (
    <TableContainer component={Paper}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', p: 2 }}>
        {/* Search and Filter Controls */}
        <TextField
          label="Search Medicine"
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mr: 2 }}
        />
        <Autocomplete
          options={["All Categories", ...uniqueCategories]}
          value={searchCategory || "All Categories"}
          onChange={(event, newValue) =>
            setSearchCategory(newValue === "All Categories" ? "" : newValue)
          }
          renderInput={(params) => (
            <TextField {...params} label="Category" variant="outlined" size="small" />
          )}
          sx={{ width: 200, mr: 2 }}
          disableClearable={false}
          freeSolo={false}
          isOptionEqualToValue={(option, value) => option === value}
        />
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Stock Status</InputLabel>
          <Select
            value={filter}
            label="Stock Status"
            onChange={(e) => setFilter(e.target.value)}
            size="small"
          >
            <MenuItem value="All">All</MenuItem>
            <MenuItem value="Low Stock">Low Stock</MenuItem>
            <MenuItem value="In Stock">In Stock</MenuItem>
            <MenuItem value="Out of Stock">Out of Stock</MenuItem>
          </Select>
        </FormControl>
      </Box>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>
              <TableSortLabel
                active={orderBy === 'medicine.name'}
                direction={orderBy === 'medicine.name' ? order : 'asc'}
                onClick={() => handleRequestSort('medicine.name')}
              >
                Medicine Name
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={orderBy === 'medicine.category'}
                direction={orderBy === 'medicine.category' ? order : 'asc'}
                onClick={() => handleRequestSort('medicine.category')}
              >
                Category
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={orderBy === 'totalStock'}
                direction={orderBy === 'totalStock' ? order : 'asc'}
                onClick={() => handleRequestSort('totalStock')}
              >
                Total Stock
              </TableSortLabel>
            </TableCell>
            <TableCell>Stock Status</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredMedicines
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((medicine) => (
              <TableRow key={medicine.id}>
                <TableCell>{medicine.medicine.name}</TableCell>
                <TableCell>{medicine.medicine.category}</TableCell>
                <TableCell>{medicine.totalStock}</TableCell>
                <TableCell>
                  <Chip
                    label={
                      medicine.totalStock === 0
                        ? 'Out of Stock'
                        : medicine.totalStock < medicine.minimumStockLevel
                          ? 'Low Stock'
                          : 'Adequate Stock'
                    }
                    color={
                      medicine.totalStock === 0
                        ? 'error'
                        : medicine.totalStock < medicine.minimumStockLevel
                          ? 'warning'
                          : 'success'
                    }
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Button
                    size="small"
                    color="primary"
                    startIcon={<ViewIcon />}
                    onClick={() => {
                      setSelectedMedicine(medicine);
                      setOpenViewMedicineDialog(true);
                    }}
                  >
                    View Details
                  </Button>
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
      />
    </TableContainer>
  );


  // Render Medicine Details Dialog
  const renderMedicineDetailsDialog = () => (
    <Dialog
      open={openViewMedicineDialog}
      onClose={() => setOpenViewMedicineDialog(false)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>Medicine Details</DialogTitle>
      <DialogContent>
        {selectedMedicine && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              {selectedMedicine.image && (
                <CardMedia
                  component="img"
                  height="200"
                  image={selectedMedicine.image}
                  alt={selectedMedicine.medicine.name}
                />
              )}
            </Grid>
            <Grid item xs={12} md={8}>
              <Typography variant="h6">Basic Information</Typography>
              <Typography>Name: {selectedMedicine.medicine.name}</Typography>
              <Typography>Description: {selectedMedicine.medicine.description}</Typography>
              <Typography>Category: {selectedMedicine.medicine.category}</Typography>
              <Typography>Manufacturer: {selectedMedicine.medicine.manufacturer}</Typography>
              <Typography>Price: {selectedMedicine.medicine.price?.toFixed(2)}</Typography>
              <Typography variant="h6" sx={{ mt: 2 }}>Stock Information</Typography>
              <Typography>Total Stock: {selectedMedicine.totalStock}</Typography>
              <Typography>Minimum Stock Level: {selectedMedicine.minimumStockLevel}</Typography>
              <Typography>Maximum Stock Level: {selectedMedicine.maximumStockLevel}</Typography>
              <Typography>Reorder Point: {selectedMedicine.reorderPoint}</Typography>
              <Typography>
                Stock Status:
                {selectedMedicine.totalStock === 0
                  ? 'Out of Stock'
                  : selectedMedicine.totalStock < selectedMedicine.minimumStockLevel
                    ? 'Low Stock'
                    : 'Adequate Stock'}
              </Typography>
              {selectedMedicine.batches && (
                <>
                  <Typography variant="h6" sx={{ mt: 2 }}>Batches</Typography>
                  {selectedMedicine.batches.map((batch, index) => (
                    <Box key={index} sx={{ mb: 1 }}>
                      <Typography>
                        Batch No: {batch.batchNo} |
                        Quantity: {batch.quantity} |
                        Manufacture Date: {new Date(batch.manufactureDate).toLocaleDateString()} |
                        Expiry Date: {new Date(batch.expiryDate).toLocaleDateString()}
                      </Typography>
                    </Box>
                  ))}
                </>
              )}
            </Grid>
          </Grid>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenViewMedicineDialog(false)}>Close</Button>
      </DialogActions>
    </Dialog>
  );


  return (
    <Container maxWidth="lg">
      <Box sx={{ p: 3, mt: -3, ml: -30 }}>
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3
        }}>
          <Typography variant="h4">Available Medicines</Typography>
        </Box>
        {renderInventoryStats()}
        {renderMedicineTable()}
        {renderMedicineDetailsDialog()}
      </Box>
    </Container>
  );
};

export default PharmacyInchargeInventoryView;
