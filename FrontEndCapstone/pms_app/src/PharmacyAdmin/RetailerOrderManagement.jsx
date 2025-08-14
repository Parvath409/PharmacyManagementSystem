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
  MenuItem,
  Select,
  Chip,
  Autocomplete,
  TextField as MuiTextField
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import axios from 'axios';

function RetailerOrderManagement() {
  // State variables
  const [orders, setOrders] = useState([]);
  const [retailers, setRetailers] = useState([]);
  const [medicines, setMedicines] = useState([]); // All medicines for dropdown
  const [openDialog, setOpenDialog] = useState(false);
  const [currentOrder, setCurrentOrder] = useState({
    retailerId: '',
    status: 'raised',
    items: [{ medicineId: '', quantity: 0 }]
  });
  const [isEditing, setIsEditing] = useState(false);

  const BASE_URL = 'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS';

  // Fetch orders, retailers, and medicines on mount
  useEffect(() => {
    fetchOrders();
    fetchRetailers();
    fetchMedicines();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/purchase-orders`);
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch orders', error);
    }
  };

  const fetchRetailers = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/retailers`);
      setRetailers(response.data);
    } catch (error) {
      console.error('Failed to fetch retailers', error);
    }
  };

  const fetchMedicines = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/medicines/all`);
      setMedicines(response.data);
    } catch (error) {
      console.error('Failed to fetch medicines', error);
    }
  };

  // Open Dialog for Add/Edit Order
  const handleOpenDialog = (order = null) => {
    if (order) {
      setCurrentOrder({
        ...order,
        items: order.items || [{ medicineId: '', quantity: 0 }]
      });
      setIsEditing(true);
    } else {
      setCurrentOrder({
        retailerId: '',
        status: 'raised',
        items: [{ medicineId: '', quantity: 0 }]
      });
      setIsEditing(false);
    }
    setOpenDialog(true);
  };

  // Add Item to Order
  const handleAddItem = () => {
    setCurrentOrder(prev => ({
      ...prev,
      items: [...prev.items, { medicineId: '', quantity: 0 }]
    }));
  };

  // Remove Item from Order
  const handleRemoveItem = (index) => {
    const newItems = [...currentOrder.items];
    newItems.splice(index, 1);
    setCurrentOrder(prev => ({ ...prev, items: newItems }));
  };

  // Save Order (Create or Update)
  const handleSaveOrder = async () => {
    try {
      if (isEditing) {
        await axios.put(`${BASE_URL}/purchase-orders/${currentOrder.id}`, currentOrder);
      } else {
        await axios.post(`${BASE_URL}/purchase-orders`, currentOrder);
      }
      fetchOrders();
      setOpenDialog(false);
    } catch (error) {
      console.error('Failed to save order', error);
    }
  };

  // Delete Order
  const handleDeleteOrder = async (id) => {
    try {
      await axios.delete(`${BASE_URL}/purchase-orders/${id}`);
      fetchOrders();
    } catch (error) {
      console.error('Failed to delete order', error);
    }
  };

  // Update Order Status
  const handleUpdateStatus = async (id, status) => {
    try {
      await axios.patch(`${BASE_URL}/purchase-orders/${id}/status?status=${status}`);
      fetchOrders();
    } catch (error) {
      console.error('Failed to update order status', error);
    }
  };

  return (
    <Box sx={{ p: 3, mt: -3, ml: -30 }}>
      <Typography variant="h4" gutterBottom>
        Pharmacy Stock Procurement
      </Typography>
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={() => handleOpenDialog()}
        sx={{ mb: 2 }}
      >
        Create New Order
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order ID</TableCell>
              <TableCell>Retailer</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{order.id}</TableCell>
                <TableCell>
                  {retailers.find(r => r.id === order.retailerId)?.name || order.retailerId}
                </TableCell>
                <TableCell>
                  <Chip
                    label={order.status}
                    color={
                      order.status === 'raised' ? 'primary' :
                        order.status === 'completed' ? 'success' :
                          order.status === 'cancelled' ? 'error' : 'default'
                    }
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {new Date(order.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => handleOpenDialog(order)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => handleDeleteOrder(order.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                  <Select
                    size="small"
                    value={order.status}
                    onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                  >
                    <MenuItem value="raised">Raised</MenuItem>
                    <MenuItem value="processing">Processing</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="cancelled">Cancelled</MenuItem>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Order Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {isEditing ? 'Edit Order' : 'Create New Order'}
        </DialogTitle>
        <DialogContent>
          {/* Retailer Selection */}
          <TextField
            select
            fullWidth
            label="Retailer"
            value={currentOrder.retailerId}
            onChange={(e) => setCurrentOrder(prev => ({
              ...prev,
              retailerId: e.target.value
            }))}
            sx={{ mb: 2 }}
          >
            {retailers.map((retailer) => (
              <MenuItem key={retailer.id} value={retailer.id}>
                {retailer.name}
              </MenuItem>
            ))}
          </TextField>

          {/* Order Items */}
          {currentOrder.items.map((item, index) => (
            <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
              <Autocomplete
                sx={{ flexGrow: 1 }}
                options={medicines}
                getOptionLabel={(option) => option.medicine?.name || ''}
                value={medicines.find(med => med.id === item.medicineId) || null}
                onChange={(e, newValue) => {
                  const newItems = [...currentOrder.items];
                  newItems[index].medicineId = newValue ? newValue.id : '';
                  setCurrentOrder(prev => ({ ...prev, items: newItems }));
                }}
                renderInput={(params) => <MuiTextField {...params} label="Medicine Name" />}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                clearOnEscape
                freeSolo={false}
              />
              <TextField
                type="number"
                label="Quantity"
                sx={{ width: 100 }}
                value={item.quantity}
                onChange={(e) => {
                  const newItems = [...currentOrder.items];
                  newItems[index].quantity = parseInt(e.target.value, 10) || 0;
                  setCurrentOrder(prev => ({ ...prev, items: newItems }));
                }}
              />
              <Button
                color="error"
                onClick={() => handleRemoveItem(index)}
              >
                Remove
              </Button>
            </Box>
          ))}
          <Button
            variant="outlined"
            onClick={handleAddItem}
            sx={{ mb: 2 }}
          >
            Add Item
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveOrder} color="primary">
            Save Order
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default RetailerOrderManagement;
