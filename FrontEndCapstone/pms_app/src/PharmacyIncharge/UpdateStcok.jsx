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
  TextField,
  Button,
  TablePagination,
  TableSortLabel,
  Autocomplete,
  CircularProgress,
} from '@mui/material';
import axios from 'axios';

const UpdateStockScreen = () => {
  // State
  const [medicines, setMedicines] = useState([]);
  const [filteredMedicines, setFilteredMedicines] = useState([]);
  const [uniqueCategories, setUniqueCategories] = useState([]);
  const [editedQuantities, setEditedQuantities] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Pagination & Sorting
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('medicine.name');
  const [order, setOrder] = useState('asc');

  // Filters
  const [searchCategory, setSearchCategory] = useState(null);  // Changed to null to work with Autocomplete controlled value
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch medicines
  useEffect(() => {
    const fetchMedicines = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get('http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/medicines/all');
        setMedicines(data);
        const categories = [...new Set(data.map(med => med.medicine.category))];
        setUniqueCategories(categories);
      } catch (err) {
        setError('Failed to fetch medicines');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMedicines();
  }, []);

  // Filter, search and sort medicines
  useEffect(() => {
    let result = [...medicines];
    if (searchCategory && searchCategory !== 'All Categories') {
      result = result.filter(med => med.medicine.category === searchCategory);
    }
    if (searchTerm) {
      result = result.filter(med => med.medicine.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    result.sort((a, b) => {
      const isAsc = order === 'asc';
      let aVal = orderBy.split('.').reduce((obj, key) => obj[key], a);
      let bVal = orderBy.split('.').reduce((obj, key) => obj[key], b);
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (aVal < bVal) return isAsc ? -1 : 1;
      if (aVal > bVal) return isAsc ? 1 : -1;
      return 0;
    });
    setFilteredMedicines(result);
    setPage(0);
  }, [medicines, searchCategory, searchTerm, orderBy, order]);

  // Handlers
  const handleChangePage = (_e, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = e => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };
  const handleRequestSort = property => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Handle quantity change - incharge can only reduce stock quantity or keep same, not increase
  const handleQuantityChange = (id, value, currentStock) => {
    if (!/^\d*$/.test(value)) return; // Numeric only
    if (value === '') {
      setEditedQuantities(prev => ({ ...prev, [id]: '' }));
      return;
    }
    const intVal = Number(value);
    if (intVal <= currentStock && intVal >= 0) {
      setEditedQuantities(prev => ({ ...prev, [id]: intVal }));
    }
    // Disallow quantities greater than current stock silently (no else block needed)
  };

  // Update quantity: submit update with reduced qty only
  const handleUpdateQuantity = async (medicine) => {
    const newQty = editedQuantities[medicine.id];
    if (newQty === undefined || newQty === '') {
      alert('Please enter a valid quantity.');
      return;
    }
    const currentStock = medicine.totalStock;
    if (newQty > currentStock) {
      alert(`Quantity cannot be greater than current stock (${currentStock}).`);
      return;
    }
    if (newQty < 0) {
      alert('Quantity cannot be negative.');
      return;
    }
    if (newQty === currentStock) {
      alert('Quantity is unchanged.');
      return;
    }
    try {
      await axios.put(
        `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/medicines/update/${medicine.id}`,
        {
          totalStock: newQty,
          lastUpdated: new Date().toISOString(),
        }
      );
      const { data } = await axios.get('http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/medicines/all');
      setMedicines(data);
      setEditedQuantities(prev => ({ ...prev, [medicine.id]: '' }));
      alert('Quantity updated successfully!');
    } catch (err) {
      alert('Failed to update quantity.');
      console.error(err);
    }
  };

  const getQuantityValue = (id, currentValue) =>
    editedQuantities[id] !== undefined ? editedQuantities[id] : currentValue;

  return (
    <Box sx={{ p: 3, mt: -3, ml: -30 }}>
    <Container maxWidth="lg" sx={{ mt: 2 }}>
      <Typography variant="h4" gutterBottom>
        Update Stock Screen (Incharge)
      </Typography>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Typography color="error">{error}</Typography>
      ) : (
        <>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
            <TextField
              label="Search Medicine"
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              sx={{ width: 250 }}
            />
            <Autocomplete
              options={['All Categories', ...uniqueCategories]}
              value={searchCategory || 'All Categories'}
              onChange={(_e, val) => setSearchCategory(val === 'All Categories' ? '' : val)}
              disableClearable
              freeSolo={false}
              renderInput={params => (
                <TextField {...params} label="Category" variant="outlined" size="small" sx={{ width: 250 }} />
              )}
            />
          </Box>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sortDirection={orderBy === 'medicine.name' ? order : false}>
                    <TableSortLabel
                      active={orderBy === 'medicine.name'}
                      direction={orderBy === 'medicine.name' ? order : 'asc'}
                      onClick={() => handleRequestSort('medicine.name')}
                    >
                      Medicine Name
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'medicine.category' ? order : false}>
                    <TableSortLabel
                      active={orderBy === 'medicine.category'}
                      direction={orderBy === 'medicine.category' ? order : 'asc'}
                      onClick={() => handleRequestSort('medicine.category')}
                    >
                      Category
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>Total Stock</TableCell>
                  <TableCell>Minimum Stock Level</TableCell>
                  <TableCell>Maximum Stock Level</TableCell>
                  <TableCell>Reduce Quantity To</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredMedicines.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No medicines found.
                    </TableCell>
                  </TableRow>
                )}
                {filteredMedicines
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map(med => (
                    <TableRow key={med.id}>
                      <TableCell>{med.medicine.name}</TableCell>
                      <TableCell>{med.medicine.category}</TableCell>
                      <TableCell>{med.totalStock}</TableCell>
                      <TableCell>{med.minimumStockLevel}</TableCell>
                      <TableCell>{med.maximumStockLevel}</TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          size="small"
                          inputProps={{ min: 0, max: med.totalStock }}
                          value={getQuantityValue(med.id, med.totalStock)}
                          onChange={e => handleQuantityChange(med.id, e.target.value, med.totalStock)}
                          sx={{ width: 100 }}
                          helperText="Can't increase, only reduce"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="primary"
                          disabled={
                            editedQuantities[med.id] === undefined ||
                            editedQuantities[med.id] === '' ||
                            Number(editedQuantities[med.id]) === med.totalStock
                          }
                          onClick={() => handleUpdateQuantity(med)}
                        >
                          Update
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
        </>
      )}
    </Container>
	</Box>
  );
};

export default UpdateStockScreen;
