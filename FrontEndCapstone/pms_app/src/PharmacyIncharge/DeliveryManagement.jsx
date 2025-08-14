import React, { useEffect, useState } from 'react';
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
  Button,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  
  TablePagination,
} from '@mui/material';
import jsPDF from "jspdf";
import "jspdf-autotable";

import axios from 'axios';

import { Snackbar, IconButton, Alert } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const DeliveryManagement = ({ selectedOrderId, onOrderViewed }) => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [orderIdFilter, setOrderIdFilter] = useState('');
  const [customerFilter, setCustomerFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState({});
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [highlightedOrderId, setHighlightedOrderId] = useState(selectedOrderId);
  const [openPrescriptionDialog, setOpenPrescriptionDialog] = useState(false);
  const [openBillDialog, setOpenBillDialog] = useState(false);
  const [customerMap, setCustomerMap] = useState({});
  const [medicineMap, setMedicineMap] = useState({});
  const [editedApprovedQuantities, setEditedApprovedQuantities] = useState({});
  const [approvedQtysSaved, setApprovedQtysSaved] = useState(false);
  const [formSaved, setFormSaved] = useState(false);
  const [loadingStatusUpdate, setLoadingStatusUpdate] = useState(false);
  const [loadingSaveApprovedQuantities, setLoadingSaveApprovedQuantities] = useState(false);
  const [loadingOrderFetch, setLoadingOrderFetch] = useState(false);
  const [error, setError] = useState(null);
  const [loadingBillGeneration, setLoadingBillGeneration] = useState(false);
  
  // Notification system states
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info', // 'success', 'error', 'warning', 'info'
    autoHideDuration: 4000
  });

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const orderStatuses = ['PENDING', 'IN_PROGRESS', 'DELIVERED', 'CANCELLED'];

  // Fetch orders on component mount
  useEffect(() => {
    fetchAllOrders();
    // eslint-disable-next-line
  }, []);
  
  // Function to scroll to highlighted order
  const scrollToHighlightedOrder = () => {
    if (highlightedOrderId && highlightedOrderId !== 'all') {
      // Use a short timeout to ensure the DOM has updated
      setTimeout(() => {
        // Find the element with the highlighted order ID
        const orderRow = document.getElementById(`order-row-${highlightedOrderId}`);
        if (orderRow) {
          orderRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  };

  // Handle selected order ID from notifications
  useEffect(() => {
    if (selectedOrderId) {
      setHighlightedOrderId(selectedOrderId);
      
      // If it's a specific order ID (not the special 'all' value)
      if (selectedOrderId !== 'all' && orders.length > 0) {
        // Find the order
        const order = orders.find(o => o._id === selectedOrderId);
        if (order) {
          // Open the details dialog for the selected order
          handleOpenDetails(order);
          // Show a notification that we found the order
          showNotification(`Viewing order #${selectedOrderId.substring(selectedOrderId.length - 6)}`, 'info');
        }
        
        // Set filters to help locate the order in the table
        if (order?.order_status) {
          setStatusFilter(order.order_status);
        } else {
          setStatusFilter('All');
        }
        
        // Set a partial order ID filter to help locate the order
        setOrderIdFilter(selectedOrderId.substring(selectedOrderId.length - 6));
        
        // Scroll to the highlighted order
        scrollToHighlightedOrder();
        
        // Set a timeout to clear the highlighting after a few seconds
        const highlightTimeout = setTimeout(() => {
          setHighlightedOrderId(null);
        }, 8000); // 8 seconds
        
        // Clean up the timeout
        return () => clearTimeout(highlightTimeout);
      } 
      // If it's "all" pending orders, filter to show only pending orders
      else if (selectedOrderId === 'all') {
        setStatusFilter('PENDING');
        setOrderIdFilter('');
        setCustomerFilter('');
      }
      
      // Notify parent that we've processed the selected order
      if (onOrderViewed) {
        onOrderViewed();
      }
    }
  }, [selectedOrderId, orders, onOrderViewed]);

  const fetchAllOrders = async () => {
    setLoadingOrderFetch(true);
    setError(null);
    try {
      const response = await axios.get(
        'http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/orders/all'
      );
      const ordersData = response.data || [];
      setOrders(ordersData);
      setFilteredOrders(ordersData);

      // Fetch customers
      const customerIds = [...new Set(ordersData.map((order) => order.ordered_by))];
      if (customerIds.length) {
        await fetchCustomers(customerIds);
      }

      // Fetch medicines
      const medicineIds = [];
      ordersData.forEach((order) => {
        order.order_items?.forEach((item) => {
          if (item.medicine_id) medicineIds.push(item.medicine_id);
        });
      });
      const uniqueMedicineIds = [...new Set(medicineIds)];
      if (uniqueMedicineIds.length) {
        await fetchMedicines(uniqueMedicineIds);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Failed to load orders');
    }
    setLoadingOrderFetch(false);
  };

  const fetchCustomers = async (customerIds) => {
    try {
      const tempMap = {};
      await Promise.all(
        customerIds.map(async (id) => {
          try {
            const res = await axios.get(
              `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/patients/id/${id}`
            );
            const custData = res.data;
            tempMap[id] = {
              firstName: custData?.first_name || '',
              lastName: custData?.last_name || '',
              phone: custData?.phone_number || '',
              email: custData?.email || '',
              gender: custData?.gender || '',
              address: custData?.address || {},
            };
          } catch (error) {
            console.error(`Error fetching customer ${id}:`, error);
            tempMap[id] = { firstName: '', lastName: '', phone: '', email: '', gender: '', address: {} };
          }
        })
      );
      setCustomerMap(tempMap);
    } catch (error) {
      console.error('Error fetching customers', error);
    }
  };

  const fetchMedicines = async (medicineIds) => {
    try {
      const tempMap = {};
      await Promise.all(
        medicineIds.map(async (id) => {
          try {
            const res = await axios.get(
              `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/medicines/id/${id}`
            );
            const med = res.data;
            tempMap[id] = {
              name: med?.medicine?.name || 'Unknown Medicine',
              category: med?.medicine?.category || '-',
              manufacturer: med?.medicine?.manufacturer || '-',
              price: Number(med?.medicine?.price) || 0,
              totalStock: Number(med?.totalStock) || 0,
            };
          } catch {
            tempMap[id] = { name: 'Unknown Medicine', category: '-', manufacturer: '-', price: 0, totalStock: 0 };
          }
        })
      );
      setMedicineMap(tempMap);
    } catch (error) {
      console.error('Error fetching medicines', error);
    }
  };

  useEffect(() => {
    // Apply filters: statusFilter, orderIdFilter, customerFilter
    let result = [...orders];

    if (statusFilter !== 'All') {
      result = result.filter((order) => order.billing_details?.approval_status === statusFilter);
    }

    if (orderIdFilter.trim() !== '') {
      const searchOrderId = orderIdFilter.trim().toLowerCase();
      result = result.filter((order) => order._id.toLowerCase().includes(searchOrderId));
    }

    if (customerFilter.trim() !== '') {
      const searchCust = customerFilter.trim().toLowerCase();
      result = result.filter((order) => {
        const cust = customerMap[order.ordered_by];
        if (!cust) return false;
        const fullName = `${cust.firstName} ${cust.lastName}`.toLowerCase();
        const phone = (cust.phone || '').toLowerCase();
        const email = (cust.email || '').toLowerCase();
        return (
          fullName.includes(searchCust) ||
          phone.includes(searchCust) ||
          email.includes(searchCust)
        );
      });
    }

    setFilteredOrders(result);
    setPage(0); // reset page when filters change
  }, [statusFilter, orderIdFilter, customerFilter, orders, customerMap]);


  // - getAllowedNextStatuses
  const getAllowedNextStatuses = (currentStatus) => {
    switch (currentStatus) {
      case 'PENDING':
        return ['IN_PROGRESS'];
      case 'IN_PROGRESS':
        return ['DELIVERED', 'CANCELLED'];
      case 'DELIVERED':
      case 'CANCELLED':
        return [];
      default:
        return [];
    }
  };
  // - updateOrderStatus
  const updateOrderStatus = async (orderId, newStatus) => {
    setLoadingStatusUpdate(true);
    try {
      const order = orders.find((o) => o._id === orderId);
      if (!order) {
        showNotification('Order not found', 'error');
        setLoadingStatusUpdate(false);
        return;
      }

      // Create updated order based on the new status
      let updatedOrder;
      
      if (newStatus === "Approved") {
        // When approving, change order_status to IN_PROGRESS
        updatedOrder = {
          ...order,
          order_status: "IN_PROGRESS",
          billing_details: {
            ...order.billing_details,
            approval_status: "Approved"
          },
          order_tracking: {
            ...order.order_tracking,
            stage_history: [
              ...(order.order_tracking?.stage_history || []),
              { stage: "Approved", timestamp: new Date().toISOString() }
            ]
          }
        };
      } else if (newStatus === "Rejected") {
        // When rejecting, keep the order_status as is, just update approval_status
        updatedOrder = {
          ...order,
          billing_details: {
            ...order.billing_details,
            approval_status: "Rejected"
          },
          order_tracking: {
            ...order.order_tracking,
            stage_history: [
              ...(order.order_tracking?.stage_history || []),
              { stage: "Rejected", timestamp: new Date().toISOString() }
            ]
          }
        };
      } else if (newStatus === "DELIVERED") {
        // When delivering, update both statuses
        updatedOrder = {
          ...order,
          order_status: "DELIVERED",
          billing_details: {
            ...order.billing_details,
            approval_status: order.billing_details.approval_status // Keep approval status
          },
          order_tracking: {
            ...order.order_tracking,
            stage_history: [
              ...(order.order_tracking?.stage_history || []),
              { stage: "DELIVERED", timestamp: new Date().toISOString() }
            ]
          }
        };
        
        // Check stock before updating for DELIVERED status
        for (const item of updatedOrder.order_items) {
          const medicine = medicineMap[item.medicine_id];
          if (!medicine) continue;
          const newStock = medicine.totalStock - (item.approved_quantity || 0);
          if (newStock < 0) {
            showNotification(
              `Not enough stock for medicine '${medicine.name}'. Stock: ${medicine.totalStock}, Approved Qty: ${item.approved_quantity}`,
              'warning'
            );
            setLoadingStatusUpdate(false);
            return;
          }
          await axios.put(
            `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/medicines/stock/${item.medicine_id}?newStock=${newStock}`
          );
        }
        await fetchMedicines(Object.keys(medicineMap));
      }

      // Update order in backend
      await axios.put(
        `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/orders/update/${orderId}`,
        updatedOrder
      );

      // Update local state
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updatedOrder : o)));
      setFilteredOrders((prev) => prev.map((o) => (o._id === orderId ? updatedOrder : o)));

      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder(updatedOrder);
      }

      if (newStatus === 'Approved' || newStatus === 'Rejected') {
        setApprovedQtysSaved(true);
        setFormSaved(true);
      } else {
        setApprovedQtysSaved(false);
        setFormSaved(false);
      }
      
      showNotification(`Order status updated to ${newStatus} successfully!`, 'success');
      
      // Trigger notification refresh across the application
      // This custom event will be captured by Main.jsx to refresh notifications
      const event = new CustomEvent('refreshNotifications');
      window.dispatchEvent(event);
    } catch (error) {
      console.error('Failed to update order status', error);
      showNotification('Error updating order status', 'error');
    }
    setLoadingStatusUpdate(false);
  };
  
  
  
    const isApprovedQtyEditable = () => {
    if (!selectedOrder) return false;
    return !approvedQtysSaved && !['DELIVERED', 'CANCELLED'].includes(selectedOrder.order_status);
  };

  const handleOpenDetails = async (order) => {
    setLoadingOrderFetch(true);
    setError(null);
    try {
      const resp = await axios.get(
        `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/orders/id/${order._id}`
      );
      const freshOrder = resp.data;

      const medIds = freshOrder.order_items?.map((item) => item.medicine_id) || [];
      if (medIds.length > 0) {
        await fetchMedicines(medIds);
      }

      const initialQtys = {};
      freshOrder.order_items?.forEach((item, idx) => {
        initialQtys[idx] = item.approved_quantity ?? item.requested_quantity ?? 0;
      });
      setEditedApprovedQuantities(initialQtys);

      setSelectedOrder(freshOrder);

      const status = freshOrder.billing_details.approval_status;
      setFormSaved(status === 'Pending' || status === 'Rejected');
      setApprovedQtysSaved(status === 'Approved' || status === 'Rejected');
      setOpenDetailsDialog(true);
    } catch (err) {
      console.error('Error fetching order details:', err);
      setError('Failed to fetch order details.');
    }
    setLoadingOrderFetch(false);
  };

  const handleQtyChange = (index, value) => {
    if (/^\d*$/.test(value)) {
      // Get the requested quantity for this item to enforce the limit
      const requestedQty = selectedOrder?.order_items[index]?.requested_quantity || 0;
      // Ensure the value doesn't exceed the requested quantity
      const numericValue = value === '' ? '' : Math.min(Math.max(Number(value), 0), requestedQty);
      setEditedApprovedQuantities((prev) => ({ ...prev, [index]: numericValue }));
    }
  };

  const checkStockAvailability = async (orderItems, approvedQtys) => {
    for (let idx = 0; idx < orderItems.length; idx++) {
      const item = orderItems[idx];
      const medId = item.medicine_id;
      const approvedQty = approvedQtys[idx] || 0;

      try {
        const medRes = await axios.get(
          `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/medicines/id/${medId}`
        );
        const med = medRes.data;
        const currentStock = Number(med?.totalStock || 0);

        if (approvedQty > currentStock) {
          showNotification(
            `Insufficient stock for medicine '${med?.medicine?.name || medId}'. Available: ${currentStock}, Approved Quantity: ${approvedQty}`,
            'warning'
          );
          return false;
        }
      } catch {
        showNotification(`Failed to check stock for medicine ID: ${medId}`, 'error');
        return false;
      }
    }
    return true;
  };

  // Add a function to fetch active offers
const fetchActiveOffers = async () => {
  try {
    const response = await axios.get(
      'http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/offers/active/true'
    );
    return response.data || [];
  } catch (error) {
    console.error('Error fetching active offers:', error);
    return [];
  }
};

  // const saveApprovedQuantities = async () => {
  //   if (!selectedOrder) return;

  //   setLoadingSaveApprovedQuantities(true);
  //   try {
  //     const stockOk = await checkStockAvailability(selectedOrder.order_items, editedApprovedQuantities);
  //     if (!stockOk) {
  //       setLoadingSaveApprovedQuantities(false);
  //       return;
  //     }

  //     const updatedItems = selectedOrder.order_items.map((item, idx) => ({
  //       ...item,
  //       approved_quantity: Number(editedApprovedQuantities[idx]) || 0,
  //     }));

  //     // Fetch active offers
  //     const activeOffers = await fetchActiveOffers();

  //     // Prepare updated order for recalculation
  //     const updatedOrder = {
  //       ...selectedOrder,
  //       order_items: updatedItems,
  //     };

  //     // Recalculate order total using backend API
  //     const recalculatedOrder = await axios.post(
  //       'http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/orders/recalculate-order-total',
  //       updatedOrder
  //     );

  //     // Update local state with recalculated order
  //     setOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? recalculatedOrder.data : o)));
  //     setFilteredOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? recalculatedOrder.data : o)));
  //     setSelectedOrder(recalculatedOrder.data);

  //     setApprovedQtysSaved(true);
  //     showNotification('Order approved and recalculated successfully!', 'success');
  //   } catch (error) {
  //     console.error('Failed to save approved quantities and recalculate order.', error);
  //     showNotification('Failed to save approved quantities.', 'error');
  //   }
  // };


  const saveApprovedQuantities = async () => {
  if (!selectedOrder || !selectedOrder.billing_details) {
    showNotification('No order selected or invalid order data.', 'error');
    return;
  }

  setLoadingSaveApprovedQuantities(true);
  try {
    const stockOk = await checkStockAvailability(selectedOrder.order_items, editedApprovedQuantities);
    if (!stockOk) {
      setLoadingSaveApprovedQuantities(false);
      return;
    }

    const updatedItems = selectedOrder.order_items.map((item, idx) => ({
      ...item,
      approved_quantity: Number(editedApprovedQuantities[idx]) || 0,
    }));

    // Fetch active offers
    const activeOffers = await fetchActiveOffers();

    // Calculate subtotal approved
    const subtotalApproved = updatedItems.reduce((total, item) => {
      return total + (item.unit_price * item.approved_quantity);
    }, 0);

    // Apply the best offer
    let discount = 0;
    let appliedOffer = null;

    for (const offer of activeOffers) {
      if (subtotalApproved >= offer.eligibility_criteria.minOrderAmount) {
        const offerDiscount =
          offer.discountType === 'percentage'
            ? (subtotalApproved * offer.discountValue) / 100
            : offer.discountValue;

        if (offerDiscount > discount) {
          discount = offerDiscount;
          appliedOffer = offer;
        }
      }
    }

    const subtotalAfterDiscount = subtotalApproved - discount;
    const gstRate = 0.18; // Assuming 18% GST
    const gstAmount = subtotalAfterDiscount * gstRate;
    const grandTotal = subtotalAfterDiscount + gstAmount;

    // Prepare updated order
    const updatedOrder = {
      ...selectedOrder,
      order_items: updatedItems,
      billing_details: {
        ...selectedOrder.billing_details,
        approval_status: 'Approved',
        applied_offers: appliedOffer
          ? [
              {
                offer_id: appliedOffer._id,
                discount_amount: discount,
                discount_type: appliedOffer.discountType,
                discount_percentage: appliedOffer.discountType === 'percentage' ? appliedOffer.discountValue : null,
              },
            ]
          : [],
        final_total: {
          subtotal_after_discount: subtotalAfterDiscount,
          gst_total: gstAmount,
          grand_total: grandTotal,
        },
      },
      order_status: 'Approved',
    };

    // Update order in backend
    await axios.put(
      `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/orders/update/${selectedOrder._id}`,
      updatedOrder
    );

    // Update local state
    setOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? updatedOrder : o)));
    setFilteredOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? updatedOrder : o)));
    setSelectedOrder(updatedOrder);

    setApprovedQtysSaved(true);
    showNotification('Order approved and recalculated successfully!', 'success');
  } catch (error) {
    console.error('Failed to save approved quantities.', error);
    showNotification('Failed to save approved quantities.', 'error');
  }
  setLoadingSaveApprovedQuantities(false);
};

const rejectOrder = async () => {
  if (!selectedOrder) return;

  setLoadingStatusUpdate(true);
  try {
    // Prepare updated order with Rejected status
    const updatedOrder = {
      ...selectedOrder,
      billing_details: {
        ...selectedOrder.billing_details,
        approval_status: "Rejected",
      },
      order_status: "Rejected",
    };

    // Update order in backend
    await axios.put(
      `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/orders/update/${selectedOrder._id}`,
      updatedOrder
    );

    // Update local state
    setOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? updatedOrder : o)));
    setFilteredOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? updatedOrder : o)));
    setSelectedOrder(updatedOrder);

    setApprovedQtysSaved(true);
    showNotification('Order rejected successfully!', 'success');
  } catch (error) {
    console.error('Failed to reject order.', error);
    showNotification('Failed to reject order.', 'error');
  }
  setLoadingStatusUpdate(false);
};

const isFormDisabled = () => {
  return (
    selectedOrder?.billing_details?.approval_status === "Approved" ||
    selectedOrder?.billing_details?.approval_status === "Rejected"
  );
};

  // Convert Uint8Array to base64 string helper
  const arrayBufferToBase64 = (buffer) => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  // Generate PDF, save to BillingDetails.doc and update the order
  const generateAndSaveBill = async () => {
    if (!selectedOrder) {
      showNotification('No order selected for bill generation.', 'warning');
      return;
    }
    debugger;
    console.log('Selected order:', selectedOrder);
    setLoadingBillGeneration(true);
    try {
      const doc = new jsPDF();
      const marginLeft = 15;
      let y = 20;

      doc.setFontSize(18);
      doc.text('Pharmacy Invoice', marginLeft, y);
      y += 10;

      doc.setFontSize(12);
      doc.text(`Order ID: ${selectedOrder._id}`, marginLeft, y);
      y += 7;

      const cust = customerMap[selectedOrder.ordered_by];
      doc.text(`Customer: ${cust ? `${cust.firstName} ${cust.lastName}` : selectedOrder.ordered_by}`, marginLeft, y);
      y += 7;

      if (cust?.phone) {
        doc.text(`Phone: ${cust.phone}`, marginLeft, y);
        y += 7;
      }
      if (cust?.address) {
        const addr = cust.address;
        let addrLine = `${addr.street || ''}, ${addr.city || ''}, ${addr.state || ''} ${addr.postal_code || ''}`;
        addrLine = addrLine.replace(/,\s*,/g, ',').replace(/^,|,$/g, '').trim();
        if (addrLine) {
          doc.text(`Address: ${addrLine}`, marginLeft, y);
          y += 7;
        }
      }
      doc.text(`Order Date: ${new Date(selectedOrder.order_date).toLocaleString()}`, marginLeft, y);
      y += 10;

      const headers = [['Medicine Name', 'Category', 'Manufacturer', 'Purchased Quantity', 'Unit Price', 'Total Price']];
      const data = selectedOrder.order_items.map((item) => {
        const med = medicineMap[item.medicine_id] || {};
        const approvedQty = item.approved_quantity || 0;
        const unitPrice = parseFloat(item.unit_price) || 0;
        const total = (unitPrice * approvedQty).toFixed(2);
        return [
          med.name || item.medicine_id,
          med.category || '-',
          med.manufacturer || '-',
          approvedQty,
          unitPrice.toFixed(2),
          total,
        ];
      });

      doc.autoTable({
        startY: y,
        head: headers,
        body: data,
        margin: { left: marginLeft, right: marginLeft },
        styles: { fontSize: 10 },
      });

      y = doc.lastAutoTable.finalY + 10;

      const billing = selectedOrder.billing_details || {};
      debugger;
      console.log('Billing Details:', selectedOrder);
      // console.log('Billing Details:', selectedOrder.billing_details.applied_offers[0].offer_id);
       const finalTotal = billing.final_total || {};
          let total1 = 0;
            selectedOrder.order_items.forEach((item) => {
              const med = medicineMap[item.medicine_id] || {};
              const approvedQty = item.approved_quantity || 0;
              const unitPrice = parseFloat(item.unit_price) || 0;
              total1 += unitPrice * approvedQty; // accumulate total without rounding here
            });
                const actualTotal = total1;
      if(selectedOrder.billing_details?.applied_offers[0] && selectedOrder.billing_details?.applied_offers[0]?.offer_id !== undefined){

        const offerDetails = await axios.get(`http://localhost:9090/Patient-Micro-Service/offers/id/${selectedOrder.billing_details.applied_offers[0].offer_id}`);
         
        
        const offdetails= offerDetails.data || {};
        console.log('Offer Details:', offdetails);
      debugger;
    if (actualTotal >= offdetails.eligibility_criteria.minOrderAmount) {
      const newTotal = offdetails.discountType === 'percentage'
        ? actualTotal - (actualTotal * offdetails.discountValue / 100)
        : actualTotal - offdetails.discountValue;

      const gst_rate = 0.18;
      const cgst = newTotal * (gst_rate / 2);
      const sgst = newTotal * (gst_rate / 2);
      const total_gst = cgst + sgst;
      const grand_total = newTotal + total_gst;

      doc.text(`Total: ${newTotal.toFixed(2)}`, marginLeft, y);
      y += 7;
      doc.text(`GST Total: ${total_gst.toFixed(2)}`, marginLeft, y);
      y += 7;
      doc.text(`Grand Total: ${grand_total.toFixed(2)}`, marginLeft, y);
    }else{
      // alert(`Order total ₹${actualTotal.toFixed(2)} does not meet the minimum criteria of ₹${offdetails.eligibility_criteria.minOrderAmount} for the applied offer.`);
      const gst_rate = 0.18;
  const cgst = actualTotal * (gst_rate / 2);
  const sgst = actualTotal * (gst_rate / 2);
  const total_gst = cgst + sgst;
  const grand_total = actualTotal + total_gst;

  doc.text(`Total: ${actualTotal.toFixed(2)}`, marginLeft, y);
  y += 7;
  doc.text(`GST Total: ${total_gst.toFixed(2)}`, marginLeft, y);
  y += 7;
  doc.text(`Grand Total: ${grand_total.toFixed(2)}`, marginLeft, y);
    }
}
else {
  const gst_rate = 0.18;
  const cgst = actualTotal * (gst_rate / 2);
  const sgst = actualTotal * (gst_rate / 2);
  const total_gst = cgst + sgst;
  const grand_total = actualTotal + total_gst;

  doc.text(`Total: ${actualTotal.toFixed(2)}`, marginLeft, y);
  y += 7;
  doc.text(`GST Total: ${total_gst.toFixed(2)}`, marginLeft, y);
  y += 7;
  doc.text(`Grand Total: ${grand_total.toFixed(2)}`, marginLeft, y);
}


      // Save PDF as base64 string
      const pdfOutput = doc.output('arraybuffer');
      const base64Data = arrayBufferToBase64(pdfOutput);

      // Construct Document object to save
      const billDoc = {
        name: `Order_${selectedOrder._id}_Bill.pdf`,
        type: 'application/pdf',
        size: pdfOutput.byteLength,
        data: base64Data,
      };

      // Update order's billing_details.doc field
      const updatedOrder = {
        ...selectedOrder,
        billing_details: {
          ...selectedOrder.billing_details,
          doc: billDoc,
        },
      };

      // Send update request
      await axios.put(
        `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/orders/update/${selectedOrder._id}`,
        updatedOrder
      );

      // Update local state
      setOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? updatedOrder : o)));
      setFilteredOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? updatedOrder : o)));
      setSelectedOrder(updatedOrder);

      showNotification('Bill generated and saved successfully.', 'success');
      
      // Trigger notification refresh across the application
      const event = new CustomEvent('refreshNotifications');
      window.dispatchEvent(event);
    } catch (e) {
      console.error('Error generating and saving bill:', e);
      showNotification('Failed to generate/save bill.', 'error');
    }
    setLoadingBillGeneration(false);
  };

  // Generate PDF, save to BillingDetails.doc and update the order
// const generateAndSaveBill = async () => {
//   if (!selectedOrder) {
//     alert('No order selected for bill generation.');
//     return;
//   }
// debugger;
//   console.log('Selected Order:', selectedOrder);
  

//   setLoadingBillGeneration(true);
//   try {
//     const doc = new jsPDF();
//     const marginLeft = 15;
//     let y = 20;

//     doc.setFontSize(18);
//     doc.text('Pharmacy Invoice', marginLeft, y);
//     y += 10;

//     doc.setFontSize(12);
//     doc.text(`Order ID: ${selectedOrder._id}`, marginLeft, y);
//     y += 7;

//     const cust = customerMap[selectedOrder.ordered_by];
//     doc.text(`Customer: ${cust ? `${cust.firstName} ${cust.lastName}` : selectedOrder.ordered_by}`, marginLeft, y);
//     y += 7;

//     if (cust?.phone) {
//       doc.text(`Phone: ${cust.phone}`, marginLeft, y);
//       y += 7;
//     }
//     if (cust?.address) {
//       const addr = cust.address;
//       let addrLine = `${addr.street || ''}, ${addr.city || ''}, ${addr.state || ''} ${addr.postal_code || ''}`;
//       addrLine = addrLine.replace(/,\s*,/g, ',').replace(/^,|,$/g, '').trim();
//       if (addrLine) {
//         doc.text(`Address: ${addrLine}`, marginLeft, y);
//         y += 7;
//       }
//     }
//     doc.text(`Order Date: ${new Date(selectedOrder.order_date).toLocaleString()}`, marginLeft, y);
//     y += 10;

//     const headers = [['Medicine Name', 'Category', 'Manufacturer', 'Requested Qty', 'Approved Qty', 'Unit Price', 'Total Price']];
//     const data = selectedOrder.order_items.map((item) => {
//       const med = medicineMap[item.medicine_id] || {};
//       const approvedQty = item.approved_quantity || 0;
//       const unitPrice = parseFloat(item.unit_price) || 0;
//       const total = (unitPrice * approvedQty).toFixed(2);
//       return [
//         med.name || item.medicine_id,
//         med.category || '-',
//         med.manufacturer || '-',
//         item.requested_quantity,
//         approvedQty,
//         unitPrice.toFixed(2),
//         total,
//       ];
//     });

//     doc.autoTable({
//       startY: y,
//       head: headers,
//       body: data,
//       margin: { left: marginLeft, right: marginLeft },
//       styles: { fontSize: 10 },
//     });

//     y = doc.lastAutoTable.finalY + 10;

//     const billing = selectedOrder.billing_details || {};
//     console.log('Billing Details:', billing);
//     // const offerDetails = await axios.get(`http://localhost:9090/Patient-Micro-Service/offers/id/${selectedOrder.billing_details.applied_offers.offer_id}`);
//     const finalTotal = billing.final_total || {};

//     let med1;
//     let approvedQty1;
//     let unitPrice1;
//     let total1;
//     const dummyData = selectedOrder.order_items.map((item) => {
//       med1 = medicineMap[item.medicine_id] || {};
//       approvedQty1 = item.approved_quantity || 0;
//       unitPrice1 = parseFloat(item.unit_price) || 0;
//       total1 = (unitPrice1 * approvedQty1).toFixed(2);
//     });
//     const actualTotal = Number((approvedQty1 * unitPrice1));
//     // const price=offerDetails.eligibility_criteria.minOrderAmount;

//     if (actualTotal === finalTotal.subtotal_after_discount) {
//       doc.text(`Subtotal after discount: ₹${finalTotal.subtotal_after_discount || '0'}`, marginLeft, y);
//       y += 7;
//       doc.text(`GST Total: ₹${finalTotal.gst_total || '0'}`, marginLeft, y);
//       y += 7;
//       doc.text(`Grand Total: ₹${finalTotal.grand_total || '0'}`, marginLeft, y);
//       y += 10;

//       doc.text(`Approval Status: ${billing.approval_status || 'N/A'}`, marginLeft, y);
//       y += 7;
//       doc.text(`Payment Status: ${billing.payment_status || 'N/A'}`, marginLeft, y);
//     } else {
//       const gst_rate = 0.18;
//       const cgst = actualTotal * (gst_rate / 2);
//       const sgst = actualTotal * (gst_rate / 2);
//       const total_gst = cgst + sgst;
//       const grand_total = actualTotal + total_gst;

//       doc.text(`Total: ₹${actualTotal || '0'}`, marginLeft, y);
//       y += 7;
//       doc.text(`GST Total: ₹${total_gst || '0'}`, marginLeft, y);
//       y += 7;
//       doc.text(`Grand Total: ₹${grand_total || '0'}`, marginLeft, y);
//       y += 10;

//       doc.text(`Approval Status: ${billing.approval_status || 'N/A'}`, marginLeft, y);
//       y += 7;
//       doc.text(`Payment Status: ${billing.payment_status || 'N/A'}`, marginLeft, y);
//     }

//     // Save PDF as base64 string
//     const pdfOutput = doc.output('arraybuffer');
//     const base64Data = arrayBufferToBase64(pdfOutput);

//     // Construct Document object to save
//     const billDoc = {
//       name: `Order_${selectedOrder._id}_Bill.pdf`,
//       type: 'application/pdf',
//       size: pdfOutput.byteLength,
//       data: base64Data,
//     };

//     // Update order's billing_details.doc field
//     const updatedOrder = {
//       ...selectedOrder,
//       billing_details: {
//         ...selectedOrder.billing_details,
//         doc: billDoc,
//       },
//     };

//     // Send update request
//     await axios.put(
//       `http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/orders/update/${selectedOrder._id}`,
//       updatedOrder
//     );

//     // Update local state
//     setOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? updatedOrder : o)));
//     setFilteredOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? updatedOrder : o)));
//     setSelectedOrder(updatedOrder);

//     alert('Bill generated and saved successfully.');
//   } catch (e) {
//     console.error('Error generating and saving bill:', e);
//     alert('Failed to generate/save bill.');
//   }
//   setLoadingBillGeneration(false);
// };



  const getPrescriptionBlobUrl = () => {
    if (!selectedOrder || !selectedOrder.prescription?.document?.data) return null;
    try {
      const base64Data = selectedOrder.prescription.document.data;
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      return URL.createObjectURL(blob);
    } catch {
      return null;
    }
  };

  const getBillBlobUrl = () => {
    if (!selectedOrder || !selectedOrder.billing_details?.doc?.data) return null;
    try {
      const base64Data = selectedOrder.billing_details.doc.data;
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: selectedOrder.billing_details.doc.type || 'application/pdf' });
      return URL.createObjectURL(blob);
    } catch {
      return null;
    }
  };

  const getStatistics = () => ({
    totalOrders: orders.length,
    pending: orders.filter((o) => o.order_status === 'PENDING').length,
    processing: orders.filter((o) => o.order_status === 'IN_PROGRESS').length,
    delivered: orders.filter((o) => o.order_status === 'DELIVERED').length,
    cancelled: orders.filter((o) => o.order_status === 'CANCELLED').length,
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'warning';
      case 'In Progress':
        return 'primary';
      case 'Delivered':
        return 'success';
      case 'Cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusMenuItemsDialog = (currentStatus) => {
    // Only allow Approved or Rejected options
    const allowedStatuses = ["Approved", "Rejected"];
    
    return allowedStatuses.map((status) => (
      <MenuItem key={status} value={status} disabled={currentStatus === status}>
        {status}
      </MenuItem>
    ));
  };

  const openPrescription = () => {
    setOpenPrescriptionDialog(true);
  };

  const closePrescription = () => {
    setOpenPrescriptionDialog(false);
  };

  const openBill = () => {
    setOpenBillDialog(true);
  };

  const closeBill = () => {
    setOpenBillDialog(false);
  };

  // Pagination handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Snackbar handlers
  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') return;
    setSnackbar(prev => ({ ...prev, open: false }));
  };
  
  // Function to show notification
  const showNotification = (message, severity = 'info', autoHideDuration = 4000) => {
    setSnackbar({
      open: true,
      message,
      severity,
      autoHideDuration
    });
  };

  const renderAppliedOffer = () => {
    const appliedOffer = selectedOrder?.billing_details?.applied_offers?.[0];
    if (appliedOffer) {
      return (
        <Typography>
          Applied Offer: {appliedOffer.title} ({appliedOffer.discountType === 'percentage' ? `${appliedOffer.discountValue}%` : `₹${appliedOffer.discountValue}`} Discount)
        </Typography>
      );
    }
    return <Typography>No offer applied.</Typography>;
  };

  return (
    <Container maxWidth="lg">
      {/* Notification Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={snackbar.autoHideDuration}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleSnackbarClose} 
          severity={snackbar.severity}
          action={
            <IconButton
              size="small"
              aria-label="close"
              color="inherit"
              onClick={handleSnackbarClose}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
      
      <Box sx={{ p: 3, mt: -3, ml: -30 }}>
        <Typography variant="h4" gutterBottom>
          Orders Management
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loadingOrderFetch ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* Filters: Order ID, Customer, Status */}
            <Box sx={{display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap'}}>
              <TextField
                label="Search Order ID"
                variant="outlined"
                size="small"
                value={orderIdFilter}
                onChange={(e) => setOrderIdFilter(e.target.value)}
                sx={{ minWidth: 200 }}
              />
              <TextField
                label="Search Customer"
                variant="outlined"
                size="small"
                value={customerFilter}
                onChange={(e) => setCustomerFilter(e.target.value)}
                placeholder="Name, Phone, or Email"
                sx={{ minWidth: 200 }}
              />
              <FormControl sx={{ minWidth: 180 }} size="small">
                <InputLabel id="status-filter-label">Filter by Status</InputLabel>
                <Select
                  labelId="status-filter-label"
                  value={statusFilter}
                  label="Filter by Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="All">All</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Approved">Approved</MenuItem>
                  <MenuItem value="Rejected">Rejected</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Orders Table */}
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Total Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredOrders
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((order) => {
                      const cust = customerMap[order.ordered_by];
                      return (
                        <TableRow 
                          key={order._id}
                          id={`order-row-${order._id}`} 
                          sx={{
                            backgroundColor: highlightedOrderId === order._id ? 'rgba(25, 118, 210, 0.12)' : 'transparent',
                            transition: 'background-color 0.3s',
                            position: 'relative', // Add for absolute positioned highlight
                            '&:hover': {
                              backgroundColor: highlightedOrderId === order._id ? 'rgba(25, 118, 210, 0.18)' : 'rgba(0, 0, 0, 0.04)'
                            }
                          }}
                        >
                          <TableCell>
                            {highlightedOrderId === order._id && (
                              <Box 
                                sx={{ 
                                  width: '4px', 
                                  height: '100%', 
                                  backgroundColor: 'primary.main',
                                  position: 'absolute',
                                  left: 0,
                                  top: 0,
                                  bottom: 0,
                                }}
                              />
                            )}
                            {order._id}
                          </TableCell>
                          <TableCell>{cust ? `${cust.firstName} ${cust.lastName}` : order.ordered_by}</TableCell>
                          <TableCell>
                            {order.billing?.total_amount ??
                              order.billing_details?.final_total?.grand_total?.toFixed(2) ??
                              'N/A'}
                          </TableCell>
                          <TableCell>
                            <Chip label={order.billing_details.approval_status} color={getStatusColor(order.billing_details.approval_status)} size="small" />
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button size="small" variant="outlined" onClick={() => handleOpenDetails(order)}>
                                Details
                              </Button>
                              {order.billing_details.approval_status === "Approved" && (
                                <Button 
                                  size="small" 
                                  variant="contained" 
                                  color="success"
                                  onClick={() => updateOrderStatus(order._id, "DELIVERED")}
                                  disabled={loadingStatusUpdate}
                                >
                                  Deliver
                                </Button>
                              )}
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>

              <TablePagination
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={filteredOrders.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </TableContainer>

            {/* Order Details Dialog */}
            <Dialog
              open={openDetailsDialog}
              onClose={() => setOpenDetailsDialog(false)}
              maxWidth="md"
              fullWidth
              aria-labelledby="order-details-dialog-title"
            >
              <DialogTitle id="order-details-dialog-title">Order Details</DialogTitle>
              <DialogContent dividers>
                {!selectedOrder || loadingOrderFetch ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <>
                    <Box>
                      <Typography variant="h6" gutterBottom>
                        Order Information
                      </Typography>
                      <Grid container spacing={2} sx={{ mb: 2 }}>
                        <Grid item xs={6}>
                          <Typography>Order ID: {selectedOrder?._id || 'N/A'}</Typography>
                          <Typography>
                            Ordered By:{' '}
                            {(() => {
                              const cust = customerMap[selectedOrder?.ordered_by];
                              return cust ? `${cust.firstName} ${cust.lastName}` : selectedOrder?.ordered_by || 'N/A';
                            })()}
                          </Typography>
                          {(() => {
                            const cust = customerMap[selectedOrder?.ordered_by];
                            return cust?.phone && <Typography>Phone: {cust.phone}</Typography>;
                          })()}
                          {(() => {
                            const cust = customerMap[selectedOrder?.ordered_by];
                            if (cust?.address) {
                              const { street, city, state, postal_code } = cust.address;
                              const addressStr = `${street ? street + ', ' : ''}${city ? city + ', ' : ''}${
                                state ? state + ' ' : ''
                              }${postal_code || ''}`;
                              return <Typography>Address: {addressStr}</Typography>;
                            }
                            return null;
                          })()}
                          <Typography>Date: {new Date(selectedOrder?.order_date).toLocaleString()}</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography>
                            Total Amount: ₹{selectedOrder?.billing_details?.final_total?.grand_total?.toFixed(2) || 'N/A'}
                          </Typography>
                          <Typography>
                            Approval Status: {selectedOrder?.billing_details?.approval_status || 'N/A'}
                          </Typography>

                          <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={openPrescription}
                              disabled={!selectedOrder?.prescription?.document?.data}
                            >
                              View Prescription
                            </Button>

                            <Button
                              variant="outlined"
                              size="small"
                              onClick={generateAndSaveBill}
                              disabled={loadingBillGeneration}
                            >
                              {loadingBillGeneration ? 'Generating...' : 'Generate Bill'}
                            </Button>

                            <Button
                              variant="outlined"
                              size="small"
                              onClick={openBill}
                              disabled={!selectedOrder?.billing_details?.doc?.data}
                            >
                              View Bill
                            </Button>
                          </Box>
                        </Grid>
                      </Grid>

                      <Typography variant="h6" gutterBottom>
                        Order Items
                      </Typography>
                      <Table size="small" stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell>Medicine Name</TableCell>
                            <TableCell>Category</TableCell>
                            <TableCell>Manufacturer</TableCell>
                            <TableCell>Requested Qty</TableCell>
                            <TableCell>Approved Qty</TableCell>
                            <TableCell>Unit Price</TableCell>
                            <TableCell>Total Price</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {selectedOrder.order_items?.map((item, idx) => {
                            const med = medicineMap[item.medicine_id] || {};
                            return (
                              <TableRow key={idx}>
                                <TableCell>{med.name || item.medicine_id}</TableCell>
                                <TableCell>{med.category || '-'}</TableCell>
                                <TableCell>{med.manufacturer || '-'}</TableCell>
                                <TableCell>{item.requested_quantity}</TableCell>
                                <TableCell>
                                  {isApprovedQtyEditable() ? (
                                    <TextField
                                      size="small"
                                      type="number"
                                      value={editedApprovedQuantities[idx] ?? ''}
                                      onChange={(e) => handleQtyChange(idx, e.target.value)}
                                      inputProps={{ min: 0, max: 9999 }}
                                      sx={{ width: 80 }}
                                      disabled={loadingSaveApprovedQuantities}
                                    />
                                  ) : (
                                    item.approved_quantity
                                  )}
                                </TableCell>
                                <TableCell>{(item.unit_price || 0).toFixed(2)}</TableCell>
                                <TableCell>
                                  {((item.unit_price || 0) * (editedApprovedQuantities[idx] || 0)).toFixed(2)}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>

                      <Typography variant="h6" sx={{ mt: 2 }} gutterBottom>
                        Order Tracking
                      </Typography>
                      <Table size="small" stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell>Stage</TableCell>
                            <TableCell>Timestamp</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {selectedOrder.order_tracking?.stage_history?.map((stage, idx) => (
                            <TableRow key={idx}>
                              <TableCell>{stage.stage}</TableCell>
                              <TableCell>{new Date(stage.timestamp).toLocaleString()}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Box>
                  </>
                )}
              </DialogContent>

              <DialogActions sx={{ pr: 3, pb: 2, flexWrap: 'wrap', gap: 1 }}>
                {!isFormDisabled() && (
                  <>
                    <Button
                      variant="contained"
                      onClick={saveApprovedQuantities}
                      disabled={loadingSaveApprovedQuantities}
                    >
                      {loadingSaveApprovedQuantities ? 'Saving...' : 'Save Approved Quantities'}
                    </Button>

                    <Button
                      variant="contained"
                      color="error"
                      onClick={rejectOrder}
                      disabled={loadingStatusUpdate}
                    >
                      {loadingStatusUpdate ? 'Rejecting...' : 'Reject'}
                    </Button>
                  </>
                )}

                <Button
                  variant="outlined"
                  onClick={generateAndSaveBill}
                  disabled={loadingBillGeneration}
                >
                  {loadingBillGeneration ? 'Generating...' : 'Generate Bill'}
                </Button>

                <Button
                  variant="outlined"
                  onClick={openBill}
                  disabled={!selectedOrder.billing_details?.doc?.data}
                >
                  View Bill
                </Button>

                <Button
                  variant="outlined"
                  onClick={openPrescription}
                  disabled={!selectedOrder.prescription?.document?.data}
                >
                  View Prescription
                </Button>

                <Button onClick={() => setOpenDetailsDialog(false)}>Close</Button>
              </DialogActions>
            </Dialog>

            {/* Prescription PDF Dialog */}
            <Dialog
              open={openPrescriptionDialog}
              onClose={closePrescription}
              maxWidth="md"
              fullWidth
              aria-labelledby="prescription-dialog-title"
            >
              <DialogTitle id="prescription-dialog-title">Prescription</DialogTitle>
              <DialogContent dividers>
                {selectedOrder && selectedOrder.prescription?.document?.data ? (
                  <iframe
                    src={getPrescriptionBlobUrl()}
                    title="Prescription PDF"
                    width="100%"
                    height="600px"
                    style={{ border: 'none' }}
                  />
                ) : (
                  <Typography>No prescription available.</Typography>
                )}
              </DialogContent>
              <DialogActions>
                <Button onClick={closePrescription}>Close</Button>
              </DialogActions>
            </Dialog>

            {/* Bill PDF Dialog */}
            <Dialog
              open={openBillDialog}
              onClose={closeBill}
              maxWidth="md"
              fullWidth
              aria-labelledby="bill-dialog-title"
            >
              <DialogTitle id="bill-dialog-title">Generated Bill</DialogTitle>
              <DialogContent dividers>
                {selectedOrder && selectedOrder.billing_details?.doc?.data ? (
                  <iframe
                    src={getBillBlobUrl()}
                    title="Generated Bill PDF"
                    width="100%"
                    height="600px"
                    style={{ border: 'none' }}
                  />
                ) : (
                  <Typography>No generated bill available.</Typography>
                )}
              </DialogContent>
              <DialogActions>
                <Button onClick={closeBill}>Close</Button>
              </DialogActions>
            </Dialog>

            {filteredOrders.length === 0 && (
              <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
                <Typography variant="h6" color="textSecondary">
                  No orders found
                </Typography>
              </Box>
            )}
          </>
        )}
      </Box>
    </Container>
  );
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught in ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <Typography variant="h6" color="error">Something went wrong.</Typography>;
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <DeliveryManagement />
    </ErrorBoundary>
  );
}

