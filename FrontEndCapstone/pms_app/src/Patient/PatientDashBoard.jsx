import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Grid,
  Divider,
  Chip,
  Avatar,
  Container,
  AppBar,
  Toolbar,
  Badge,
  IconButton,
  Paper,
  Stack,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Fab,
  Rating,
  Snackbar,
  Alert,
  Slider,
} from "@mui/material";
import {
  ShoppingCart,
  Add,
  Remove,
  LocalPharmacy,
  Notifications,
  AccountCircle,
  Feedback as FeedbackIcon,
  History,
  Search,
} from "@mui/icons-material";
import axios from "axios";
import AccountMenu from "../Components/AccountMenu";
import Autocomplete from "@mui/material/Autocomplete";
import jsPDF from "jspdf";
import "jspdf-autotable";
import Marquee from 'react-fast-marquee'; // Correctly import Marquee
// import { History } from "@mui/icons-material";



const BASE_URL = "http://localhost:9090/Patient-Micro-Service";
const MEDICINE_ENDPOINTS = {
  GET_ALL: `${BASE_URL}/medicines/all`,
  UPDATE_STOCK: (id, newStock) => `${BASE_URL}/medicines/stock/${id}?newStock=${newStock}`,
  GET_BY_ID: (id) => `${BASE_URL}/medicines/id/${id}`,
};
const ORDER_ENDPOINTS = {
  CREATE: "http://localhost:9090/Orders-Micro-Service-PMS/orders/create",
  GET_BY_PATIENT: (patientId) => `${BASE_URL}/orders/user/${patientId}`,
};
const OFFERS_ENDPOINT = `${BASE_URL}/offers/all`;

const getStockStatus = (medicine) => {
  const totalStock = medicine.totalStock || 0;
  const currentStock = medicine.currentStock || 0;
  const stockLevel = Math.max(totalStock, currentStock);

  if (stockLevel <= 0) {
    return { isAvailable: false, statusText: "Out of Stock", statusColor: "error", chipColor: "error" };
  }
  const explicitStatus = medicine.stockStatus;
  if (explicitStatus === "Low Stock" || explicitStatus === "Critical") {
    return { isAvailable: true, statusText: explicitStatus, statusColor: "warning.main", chipColor: "warning" };
  }
  return { isAvailable: true, statusText: "Available", statusColor: "success.main", chipColor: "success" };
};




// ---- feedbak fomr--//
// --- Feedback Form Dialog Component ---
function FeedbackFormDialog({ open, onClose, user }) {
  const FEEDBACK_API_URL = `${BASE_URL}/feedbacks`;
    const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const handleFeedbackOpen = () => setIsFeedbackOpen(true);
  const handleFeedbackClose = () => setIsFeedbackOpen(false);

  const [form, setForm] = useState({
    userId: user || "",
    rating: 3,
    comment: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Reset form when opening dialog
  React.useEffect(() => {
    if (open) {
      setForm({ userId: user || "", rating: 3, comment: "" });
      setSuccess("");
      setError("");
      setLoading(false);
    }
  }, [open, user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRatingChange = (_, value) => {
    setForm((prev) => ({ ...prev, rating: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    // Validation
    if (!form.userId.trim()) {
      setError("User name is required");
      setLoading(false);
      return;
    }
    if (!form.comment.trim()) {
      setError("Comment cannot be empty");
      setLoading(false);
      return;
    }
    if (form.rating < 1 || form.rating > 5) {
      setError("Rating must be between 1 and 5");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(FEEDBACK_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: form.userId,
          rating: form.rating,
          createdAt: new Date().toISOString(), // Set createdAt to current time
          comment: form.comment,
        }),
      });

      if (!response.ok) throw new Error("Failed to submit feedback");

      setSuccess("Feedback submitted successfully!");
      // Reset comment and rating but keep userId
      setForm({ userId: user|| "", rating: 3, comment: "" });
      // Automatically close the dialog after successful submission
      setTimeout(() => {
        onClose();
      }, 1000); // Close after 1 second to allow user to see success message
    } catch (err) {
      setError(err.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <FeedbackIcon color="primary" sx={{ mr: 1 }} fontSize="large" />
          Submit Your Feedback
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          {/* <TextField
            label="User Name"
            name="user"
            value={form.userId}
            onChange={handleChange}
            required
            fullWidth
            sx={{ mb: 2 }}
            disabled={Boolean(user)} // disable editing if userId is provided
          /> */}

          <Typography sx={{ mb: 1 }}>Rating</Typography>
          <Rating
            name="rating"
            value={form.rating}
            onChange={handleRatingChange}
            precision={1}
            max={5}
            sx={{ mb: 2 }}
          />

          <TextField
            label="Comment"
            name="comment"
            value={form.comment}
            onChange={handleChange}
            required
            fullWidth
            multiline
            minRows={3}
            sx={{ mb: 2 }}
          />

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button onClick={onClose} disabled={loading}>
              Close
            </Button>
            <Button type="submit" variant="contained" color="primary" disabled={loading}>
              {loading ? "Submitting..." : "Submit Feedback"}
            </Button>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
}


// -------- Prescription Upload Dialog Component ---------
const PrescriptionUploadDialog = ({ open, onClose, onUpload }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState(null);

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const handleFileChange = (e) => {
    setError(null);
    const file = e.target.files[0];
    if (file) {
      if (file.type !== "application/pdf") {
        setError("Only PDF files are allowed.");
        setSelectedFile(null);
        return;
      }
      if (file.size === 0) {
        setError("Empty file selected.");
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUploadClick = async () => {
    if (!selectedFile) {
      setError("Please select a PDF file.");
      return;
    }
    try {
      const base64Data = await fileToBase64(selectedFile);
      const base64Only = base64Data.split(",")[1]; // remove prefix
      const prescriptionObj = {
        document: {
          name: selectedFile.name,
          type: selectedFile.type,
          size: selectedFile.size,
          data: base64Only,
        },
      };
      onUpload(prescriptionObj);
      onClose();
      setSelectedFile(null);
      setError(null);
    } catch {
      setError("Failed to read the file. Please try again.");
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Upload Prescription (PDF only)</DialogTitle>
      <DialogContent>
        <input type="file" accept="application/pdf" onChange={handleFileChange} style={{ marginTop: 8 }} />
        {selectedFile && (
          <>
            <Typography variant="body2" mt={2}>
              Selected File: {selectedFile.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Size: {(selectedFile.size / 1024).toFixed(2)} KB
            </Typography>
          </>
        )}
        {error && (
          <Typography variant="body2" color="error" mt={2}>
            {error}
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button variant="contained" onClick={handleUploadClick}>
          Upload
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ---------------- MedicineCard Component ----------------
const MedicineCard = ({ medicine, onAddToCart, cartItems }) => {
  const [quantity, setQuantity] = useState(1);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const currentCartItem = cartItems.find((item) => item.id === medicine.id);
  const cartQuantity = currentCartItem ? currentCartItem.quantity : 0;

  const stockInfo = getStockStatus(medicine);
  const { isAvailable, statusText, statusColor } = stockInfo;
  const actualStock = Math.max(medicine.totalStock || 0, medicine.currentStock || 0);

  return (
    <>
      <Card
        sx={{
          width: 320,
          m: 1,
          display: "flex",
          flexDirection: "column",
          borderRadius: 3,
          boxShadow: 4,
          opacity: isAvailable ? 1 : 0.7,
          border: !isAvailable ? "2px solid #f44336" : "1px solid rgba(0,0,0,0.12)",
          transition: "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: 8
          }
        }}
      >
        <Box sx={{
          height: 160,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          bgcolor: "#f8f9fa",
          overflow: 'hidden',
          borderRadius: "8px 8px 0 0",
          padding: 1,
          position: 'relative'
        }}>
          <CardMedia
            component="img"
            image={medicine.image || "/no-medicine.png"}
            alt={medicine.medicine?.name || "Medicine"}
            sx={{
              height: '85%',
              width: 'auto',
              maxWidth: '85%',
              objectFit: "contain",
              borderRadius: "4px",
              filter: !isAvailable ? "grayscale(50%)" : "none",
              transition: "transform 0.3s ease-in-out",
              boxShadow: "0 4px 8px rgba(0,0,0,0.08)",
              "&:hover": {
                transform: "scale(1.05)"
              }
            }}
          />
          {!isAvailable && (
            <Box sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'error.main',
              color: 'white',
              fontSize: '0.7rem',
              fontWeight: 'bold',
              py: 0.5,
              px: 1,
              borderRadius: '4px',
              boxShadow: 1
            }}>
              OUT OF STOCK
            </Box>
          )}
        </Box>
        <CardContent sx={{ flexGrow: 1, pb: 1, px: 2 }}>
          <Typography 
            variant="h6" 
            gutterBottom 
            sx={{
              fontWeight: 600,
              height: '48px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              lineHeight: 1.2
            }}
          >
            {medicine.medicine?.name || medicine.name || "Unknown Medicine"}
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={12}>
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{
                  mb: 1,
                  height: '40px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical'
                }}
              >
                <strong>Description:</strong>{" "}
                {medicine.medicine?.description || medicine.description || "N/A"}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2">
                <strong>Category:</strong> {medicine.medicine?.category || medicine.category || "N/A"}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="body2">
                <strong>Manufacturer:</strong>{" "}
                {medicine.medicine?.manufacturer || medicine.manufacturer || "N/A"}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography 
                variant="subtitle1" 
                color="primary.main" 
                sx={{ 
                  fontWeight: 'bold',
                  fontSize: '1.1rem'
                }}
              >
                ₹{medicine.medicine?.price || medicine.price || "0"}
              </Typography>
            </Grid>
            <Grid item xs={6}></Grid>
          </Grid>
          <Divider sx={{ mt: 1, mb: 1 }} />
          <Grid container spacing={1} alignItems="center">
            <Grid item xs>
              <Typography color={statusColor} fontWeight={600} variant="body2">
                {statusText}
              </Typography>
              {!isAvailable && (
                <Typography variant="caption" color="error.main">
                  Currently unavailable
                </Typography>
              )}
            </Grid>
            {cartQuantity > 0 && (
              <Grid item>
                <Chip
                  icon={<ShoppingCart />}
                  label={`In Cart: ${cartQuantity}`}
                  color="primary"
                  size="small"
                  variant="outlined"
                />
              </Grid>
            )}
          </Grid>
        </CardContent>
        <CardActions sx={{ 
          justifyContent: "space-between", 
          pt: 0, 
          px: 2, 
          pb: 1,
          bgcolor: 'rgba(0,0,0,0.02)',
          borderTop: '1px solid rgba(0,0,0,0.05)'
        }}>
          <Button 
            variant="text" 
            size="small" 
            onClick={() => setIsDetailOpen(true)}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.main'
              }
            }}
          >
            Details
          </Button>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton
              size="small"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={!isAvailable}
              sx={{ 
                color: 'primary.main', 
                bgcolor: 'rgba(25, 118, 210, 0.04)',
                '&:hover': { bgcolor: 'rgba(25, 118, 210, 0.12)' }
              }}
            >
              <Remove fontSize="small" />
            </IconButton>
            <Typography
              variant="body2"
              sx={{
                minWidth: "24px",
                textAlign: "center",
                color: !isAvailable ? "text.disabled" : "text.primary",
                fontWeight: 'medium'
              }}
            >
              {quantity}
            </Typography>
            <IconButton
              size="small"
              onClick={() => setQuantity(Math.min(actualStock, quantity + 1))}
              disabled={!isAvailable || quantity >= actualStock}
              sx={{ 
                color: 'primary.main', 
                bgcolor: 'rgba(25, 118, 210, 0.04)',
                '&:hover': { bgcolor: 'rgba(25, 118, 210, 0.12)' }
              }}
            >
              <Add fontSize="small" />
            </IconButton>
            <Button
              variant="contained"
              size="small"
              startIcon={<ShoppingCart />}
              onClick={() => onAddToCart(medicine, quantity)}
              disabled={!isAvailable}
              sx={{
                ml: 1,
                boxShadow: 1,
                '&:hover': { boxShadow: 2 },
                ...(!isAvailable && {
                  bgcolor: "grey.400",
                  color: "grey.600",
                  "&:hover": { bgcolor: "grey.400" },
                }),
              }}
            >
              {isAvailable ? "Add" : "Out of Stock"}
            </Button>
          </Box>
        </CardActions>
      </Card>
      <Dialog open={isDetailOpen} onClose={() => setIsDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Medicine Details
          {!isAvailable && (
            <Chip label="OUT OF STOCK" color="error" size="small" sx={{ ml: 2, fontWeight: "bold" }} />
          )}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <Box sx={{ textAlign: "center" }}>
                <img
                  src={medicine.image || "/no-medicine.png"}
                  alt={medicine.medicine?.name || medicine.name}
                  style={{
                    width: 120,
                    height: 120,
                    objectFit: "cover",
                    borderRadius: 8,
                    background: "#f5f5f5",
                    filter: !isAvailable ? "grayscale(50%)" : "none",
                  }}
                />
              </Box>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography variant="h6" gutterBottom>
                {medicine.medicine?.name || medicine.name}
              </Typography>
              <Typography variant="body2" paragraph>
                <strong>Description:</strong> {medicine.medicine?.description || medicine.description || "N/A"}
              </Typography>
              <Typography variant="body2" paragraph>
                <strong>Category:</strong> {medicine.medicine?.category || medicine.category || "N/A"}
              </Typography>
              <Typography variant="body2" paragraph>
                <strong>Manufacturer:</strong> {medicine.medicine?.manufacturer || medicine.manufacturer || "N/A"}
              </Typography>
              <Typography variant="body2" paragraph>
                <strong>Price:</strong> ₹{medicine.medicine?.price || medicine.price || "0"}
              </Typography>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDetailOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

// ---------------- ShoppingCartDialog Component ----------------
const ShoppingCartDialog = ({
  open,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  offers,
  selectedOffer,
  onSelectOffer,
  prescription,
  onOpenPrescriptionUpload,
}) => {
  const subtotal = cartItems.reduce(
    (sum, item) => sum + ((item.medicine?.price || item.price || 0) * item.quantity),
    0
  );

  let eligibleOffer = null;
  let offerDiscount = 0;
  if (selectedOffer) {
    const minOrder = selectedOffer.eligibility_criteria?.minOrderAmount || 0;
    if (subtotal >= minOrder) {
      eligibleOffer = selectedOffer;
      if (selectedOffer.discountType.toUpperCase() === "PERCENTAGE") {
        offerDiscount = subtotal * (selectedOffer.discountValue / 100);
      } else if (selectedOffer.discountType.toUpperCase() === "FLAT") {
        offerDiscount = selectedOffer.discountValue;
      }
      offerDiscount = Math.min(offerDiscount, subtotal);
    }
  }

  const discountedSubtotal = Math.max(subtotal - offerDiscount, 0);
  const gst_rate = 0.18;
  const cgst = discountedSubtotal * (gst_rate / 2);
  const sgst = discountedSubtotal * (gst_rate / 2);
  const total_gst = cgst + sgst;
  const grand_total = discountedSubtotal + total_gst;

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
        }
      }}
    >
      <DialogTitle sx={{ 
        bgcolor: 'primary.main',
        color: 'white', 
        py: 2,
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <ShoppingCart />
          <Typography variant="h6" component="span">
            Shopping Cart ({cartItems.length} items)
          </Typography>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ px: 3, py: 2 }}>
        {cartItems.length === 0 ? (
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center',
            justifyContent: 'center', 
            py: 8
          }}>
            <ShoppingCart sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Your cart is empty
            </Typography>
            <Typography color="text.secondary" variant="body2">
              Add medicines to your cart to proceed with your order
            </Typography>
          </Box>
        ) : (
          <>
            <List sx={{ 
              bgcolor: 'background.paper',
              borderRadius: 1,
              overflow: 'hidden',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              {cartItems.map((item) => (
                <ListItem 
                  key={item.id} 
                  divider
                  sx={{ 
                    py: 1.5,
                    px: 2,
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.01)' } 
                  }}
                >
                  <ListItemAvatar>
                    <Avatar 
                      src={item.image || "/no-medicine.png"} 
                      variant="rounded"
                      sx={{ width: 48, height: 48, boxShadow: 1 }}
                    />
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                        {item.medicine?.name || item.name}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="body2" color="text.secondary">
                        ₹{item.medicine?.price || item.price} each • {item.medicine?.category || item.category || "Medicine"}
                      </Typography>
                    }
                    sx={{ mr: 2 }}
                  />
                  <Box sx={{ 
                    display: "flex", 
                    alignItems: "center", 
                    gap: 1.5,
                    bgcolor: 'background.default',
                    borderRadius: 1,
                    px: 1,
                    py: 0.5,
                    ml: 'auto',
                  }}>
                    <IconButton
                      size="small"
                      onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      sx={{
                        color: 'primary.main',
                        bgcolor: 'action.hover',
                        '&:hover': { bgcolor: 'action.selected' }
                      }}
                    >
                      <Remove fontSize="small" />
                    </IconButton>
                    <Typography sx={{ 
                      minWidth: "36px", 
                      textAlign: "center",
                      fontWeight: 'medium',
                      userSelect: 'none'
                    }}>
                      {item.quantity}
                    </Typography>
                    <IconButton 
                      size="small" 
                      onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      sx={{
                        color: 'primary.main',
                        bgcolor: 'action.hover',
                        '&:hover': { bgcolor: 'action.selected' }
                      }}
                    >
                      <Add fontSize="small" />
                    </IconButton>
                    
                    <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                    
                    <Typography sx={{ 
                      minWidth: "100px", 
                      textAlign: "right", 
                      fontWeight: "bold",
                      color: 'primary.main'
                    }}>
                      ₹{((item.medicine?.price || item.price || 0) * item.quantity).toFixed(2)}
                    </Typography>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => onRemoveItem(item.id)}
                      sx={{ 
                        ml: 1,
                        '&:hover': { bgcolor: 'error.light', color: 'white' } 
                      }}
                      title="Remove from cart"
                    >
                      <Remove fontSize="small" />
                    </IconButton>
                  </Box>
                </ListItem>
              ))}
            </List>

            {/* Prescription Upload Section */}
            <Paper 
              elevation={0} 
              sx={{ 
                p: 2.5, 
                mt: 4, 
                mb: 3, 
                borderRadius: 2, 
                border: '1px dashed',
                borderColor: 'divider',
                bgcolor: 'background.default'
              }}
            >
              <Box sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: 'wrap',
                gap: 2
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="subtitle1" sx={{ mr: 2, fontWeight: 500 }}>
                    Prescription Document
                  </Typography>
                  <Button 
                    variant="outlined" 
                    onClick={onOpenPrescriptionUpload}
                    startIcon={prescription ? <i className="fas fa-sync-alt"/> : <i className="fas fa-upload"/>}
                    size="medium"
                  >
                    {prescription ? "Change Prescription" : "Upload Prescription"}
                  </Button>
                </Box>
                {prescription && (
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    p: 1,
                    px: 2,
                    bgcolor: 'success.light',
                    color: 'success.dark',
                    borderRadius: 1,
                  }}>
                    <i className="fas fa-file-pdf" style={{ marginRight: '8px' }} />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {prescription.document.name}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Paper>

            {/* Offers Section */}
            {offers && offers.length > 0 && (
              <Paper
                elevation={0} 
                sx={{ 
                  p: 2.5, 
                  mb: 3, 
                  mt: 3,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ 
                  fontWeight: 500,
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <i className="fas fa-tags" style={{ marginRight: '8px' }}/>
                  Available Offers
                </Typography>
                <List sx={{ py: 1 }}>
                  {offers.map((offer) => {
                    const minOrder = offer.eligibility_criteria?.minOrderAmount || 0;
                    const eligible = subtotal >= minOrder;
                    const isSelected = selectedOffer && selectedOffer._id === offer._id;
                    return (
                      <ListItem
                        key={offer._id}
                        sx={{ 
                          opacity: eligible ? 1 : 0.5,
                          py: 1,
                          px: 2,
                          bgcolor: isSelected ? 'primary.lighter' : 'transparent',
                          borderRadius: 1,
                          mb: 0.5,
                          transition: 'all 0.2s',
                          '&:hover': { bgcolor: eligible ? (isSelected ? 'primary.lighter' : 'action.hover') : 'transparent' }
                        }}
                        secondaryAction={
                          eligible ? (
                            isSelected ? (
                              <Button
                                size="small"
                                color="primary"
                                variant="contained"
                                onClick={() => onSelectOffer(null)}
                                startIcon={<i className="fas fa-times"/>}
                              >
                                Remove
                              </Button>
                            ) : (
                              <Button 
                                size="small" 
                                onClick={() => onSelectOffer(offer)} 
                                variant="outlined"
                                startIcon={<i className="fas fa-check"/>}
                              >
                                Apply
                              </Button>
                            )
                          ) : (
                            <Chip
                              label={`Min order ₹${minOrder}`}
                              size="small"
                              color="default"
                              variant="outlined"
                            />
                          )
                        }
                      >
                        <ListItemText
                          primary={
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {offer.title}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="body2" color="text.secondary">
                              {offer.discountType.toUpperCase() === "PERCENTAGE"
                                ? `${offer.discountValue}% off on your order`
                                : `Flat ₹${offer.discountValue} off`}
                              {offer.eligibility_criteria && ` | Min order: ₹${minOrder}`}
                            </Typography>
                          }
                        />
                      </ListItem>
                    );
                  })}
                </List>

                {!eligibleOffer && selectedOffer && (
                  <Alert severity="warning" sx={{ mt: 1 }}>
                    Cart total does not meet this offer's minimum requirement. Offer will not be applied.
                  </Alert>
                )}

                {eligibleOffer && offerDiscount > 0 && (
                  <Alert 
                    severity="success" 
                    sx={{ mt: 2 }}
                    icon={<i className="fas fa-check-circle" />}
                  >
                    <Typography variant="body2">
                      Offer <strong>{eligibleOffer.title}</strong> applied! You save <strong>₹{offerDiscount.toFixed(2)}</strong> on this order.
                    </Typography>
                  </Alert>
                )}
              </Paper>
            )}

            {/* Order Summary Box */}
            {cartItems.length > 0 && (
              <Paper
                elevation={0} 
                sx={{ 
                  p: 2, 
                  mb: 3, 
                  mt: 3,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  minHeight: '260px' /* Increase container size to fit all content */
                }}
              >
                <Typography variant="subtitle1" gutterBottom sx={{ 
                  fontWeight: 500,
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  pb: 1,
                  mb: 1
                }}>
                  <i className="fas fa-receipt" style={{ marginRight: '8px' }}/>
                  Order Summary
                </Typography>

                {/* No scrollbar, full content visible */}
                <Box>
                  {/* Items Total */}
                  <Box sx={{ 
                    mb: 1, 
                    py: 1,
                    px: 1.5,
                    borderRadius: 1, 
                    bgcolor: 'background.default',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>Items Total:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                      ₹{subtotal.toFixed(2)}
                    </Typography>
                  </Box>
                  
                  {/* Discount Section */}
                  {offerDiscount > 0 && (
                    <>
                      <Box sx={{ 
                        mb: 1, 
                        py: 1,
                        px: 1.5,
                        borderRadius: 1, 
                        bgcolor: 'success.lighter',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <Typography variant="body2" color="success.main" sx={{ fontWeight: 500, display: 'flex', alignItems: 'center' }}>
                          <i className="fas fa-tags" style={{ marginRight: '8px', fontSize: '12px' }}/>
                          Discount:
                        </Typography>
                        <Typography variant="body2" color="success.main" sx={{ fontWeight: 500 }}>
                          - ₹{offerDiscount.toFixed(2)}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ 
                        mb: 1, 
                        py: 1,
                        px: 1.5,
                        borderRadius: 1, 
                        bgcolor: 'background.default',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>After Discount:</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                          ₹{discountedSubtotal.toFixed(2)}
                        </Typography>
                      </Box>
                    </>
                  )}
                  
                  <Divider sx={{ my: 1 }} />
                  
                  {/* CGST */}
                  <Box sx={{ 
                    mb: 1, 
                    py: 1,
                    px: 1.5, 
                    borderRadius: 1, 
                    bgcolor: 'background.default',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>CGST (9%):</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      ₹{cgst.toFixed(2)}
                    </Typography>
                  </Box>
                  
                  {/* SGST */}
                  <Box sx={{ 
                    mb: 1, 
                    py: 1,
                    px: 1.5, 
                    borderRadius: 1, 
                    bgcolor: 'background.default',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>SGST (9%):</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      ₹{sgst.toFixed(2)}
                    </Typography>
                  </Box>
                </Box>
                
                <Divider sx={{ my: 1 }} />
                
                {/* Grand Total */}
                <Box sx={{ 
                  py: 1,
                  px: 1.5, 
                  borderRadius: 1, 
                  bgcolor: 'primary.lighter',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <Typography variant="subtitle2" color="primary.main" sx={{ fontWeight: 600 }}>Grand Total:</Typography>
                  <Typography variant="subtitle2" color="primary.main" sx={{ fontWeight: 'bold' }}>
                    ₹{grand_total.toFixed(2)}
                  </Typography>
                </Box>
              </Paper>
            )}
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ 
        px: 3, 
        py: 2.5, 
        justifyContent: "space-between",
        bgcolor: 'background.default',
        borderTop: '1px solid',
        borderColor: 'divider'
      }}>
        {cartItems.length > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box>
              <Button 
                onClick={onClose} 
                sx={{ mr: 1 }}
                startIcon={<i className="fas fa-arrow-left"/>}
              >
                Continue Shopping
              </Button>
              <Button
                variant="contained"
                onClick={() =>
                  onPlaceOrder({
                    eligibleOffer,
                    offerDiscount,
                    discountedSubtotal,
                    cgst,
                    sgst,
                    total_gst,
                    grand_total,
                  })
                }
                disabled={cartItems.length === 0}
                sx={{ 
                  ml: 2, 
                  px: 3,
                  py: 1, 
                  boxShadow: 2,
                  '&:hover': { boxShadow: 4 }
                }}
                startIcon={<i className="fas fa-shopping-bag"/>}
              >
                Place Order
              </Button>
            </Box>
          </Box>
        )}
        
        {cartItems.length === 0 && (
          <Button onClick={onClose} variant="contained" startIcon={<i className="fas fa-arrow-left"/>}>
            Back to Shopping
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

// ----------- OrderHistoryDialog Component ---------------
const OrderHistoryDialog = ({ open, onClose, orders, medicineDetailsMap, setSnackbar }) => {
  const [openBillDialog, setOpenBillDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [generatingBill, setGeneratingBill] = useState(false);

  const closeBill = () => {
    setOpenBillDialog(false);
  };

  const openBill = (order) => {
    setSelectedOrder(order);
    setOpenBillDialog(true);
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
    } catch (error) {
      console.error("Error creating bill blob URL:", error);
      return null;
    }
  };
  
  const generateBill = (order) => {
    setGeneratingBill(true);
    
    try {
      const doc = new jsPDF();
      
      // Add header with styling
      doc.setFillColor(25, 118, 210); // Primary blue color
      doc.rect(0, 0, doc.internal.pageSize.width, 25, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.text("HealthSure Pharmacy", 105, 15, { align: "center" });
      
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(16);
      doc.text("Invoice", 105, 35, { align: "center" });
      
      // Add order details with better formatting
      doc.setFontSize(10);
      doc.setDrawColor(200, 200, 200);
      doc.setFillColor(245, 245, 245);
      doc.rect(15, 40, 180, 25, 'F');
      doc.rect(15, 40, 180, 25, 'S');
      
      doc.setFontSize(11);
      doc.text(`Order ID: ${order.id || order._id}`, 20, 48);
      doc.text(`Date: ${new Date(order.order_date).toLocaleDateString()}`, 20, 55);
      doc.text(`Customer: ${order.ordered_by}`, 120, 48);
      doc.text(`Status: ${order.order_status || "N/A"}`, 120, 55);
      
      // Add items table with improved styling
      const tableColumn = ["Medicine", "Quantity", "Unit Price", "Total"];
      const tableRows = [];
      
      (order.order_items || []).forEach((item) => {
        const med = medicineDetailsMap[item.medicine_id] || {
          name: item.medicine_name || "Unknown Medicine",
        };
        
        // Handle numeric conversion
        const unitPrice = parseFloat(item.unit_price || 0);
        const quantity = parseInt(item.approved_quantity || item.requested_quantity || 0);
        const totalPrice = unitPrice * quantity;
        
        const itemData = [
          med.name,
          quantity,
          `₹${unitPrice.toFixed(2)}`,
          `₹${totalPrice.toFixed(2)}`
        ];
        tableRows.push(itemData);
      });
      
      // Add a nice styled table
      doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 75,
        theme: 'grid',
        styles: { fontSize: 10 },
        headStyles: { fillColor: [25, 118, 210], textColor: [255, 255, 255], fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        margin: { top: 75 }
      });
      
      const finalY = doc.lastAutoTable.finalY + 15;
      
      // Add payment summary in a bordered box
      doc.setDrawColor(200, 200, 200);
      doc.setFillColor(250, 250, 250);
      doc.rect(100, finalY, 95, 65, 'F');
      doc.rect(100, finalY, 95, 65, 'S');
      
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text("Payment Summary", 105, finalY + 10);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      
      let currentY = finalY + 20;
      let leftMargin = 105;
      
      // Subtotal
      doc.text("Subtotal:", leftMargin, currentY);
      doc.text(`₹${parseFloat(order.billing_details?.subtotal_approved || 0).toFixed(2)}`, 185, currentY, { align: 'right' });
      currentY += 8;
      
      // Discount if applicable
      if (order.billing_details?.applied_offers && order.billing_details.applied_offers.length > 0) {
        doc.setTextColor(76, 175, 80); // Green color for discount
        doc.text("Discount:", leftMargin, currentY);
        doc.text(`-₹${parseFloat(order.billing_details.applied_offers[0].discount_amount || 0).toFixed(2)}`, 185, currentY, { align: 'right' });
        currentY += 8;
        
        doc.setTextColor(0, 0, 0);
        doc.text("After Discount:", leftMargin, currentY);
        doc.text(`₹${parseFloat(order.billing_details?.final_total?.subtotal_after_discount || 0).toFixed(2)}`, 185, currentY, { align: 'right' });
        currentY += 8;
      }
      
      // GST details
      doc.text(`CGST (${(parseFloat(order.billing_details?.gst_rate || 0) * 50).toFixed(1)}%):`, leftMargin, currentY);
      doc.text(`₹${parseFloat(order.billing_details?.gst_calculation?.cgst_amount || 0).toFixed(2)}`, 185, currentY, { align: 'right' });
      currentY += 8;
      
      doc.text(`SGST (${(parseFloat(order.billing_details?.gst_rate || 0) * 50).toFixed(1)}%):`, leftMargin, currentY);
      doc.text(`₹${parseFloat(order.billing_details?.gst_calculation?.sgst_amount || 0).toFixed(2)}`, 185, currentY, { align: 'right' });
      currentY += 8;
      
      // Add a line before grand total
      doc.setDrawColor(25, 118, 210);
      doc.setLineWidth(0.5);
      doc.line(105, currentY, 185, currentY);
      currentY += 5;
      
      // Grand total with bold text
      doc.setFont(undefined, 'bold');
      doc.setTextColor(25, 118, 210);
      doc.setFontSize(12);
      doc.text("Grand Total:", leftMargin, currentY);
      doc.text(`₹${parseFloat(order.billing_details?.final_total?.grand_total || 0).toFixed(2)}`, 185, currentY, { align: 'right' });
      
      // Reset font and color
      doc.setFont(undefined, 'normal');
      doc.setTextColor(0, 0, 0);
      
      // Add payment status
      doc.setFontSize(10);
      doc.text(`Payment Status: ${order.billing_details?.payment_status || "N/A"}`, 15, finalY + 20);
      
      // Add footer with pharmacy details
      doc.setFillColor(240, 240, 240);
      doc.rect(0, 270, doc.internal.pageSize.width, 25, 'F');
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text("HealthSure Pharmacy - Your health, our priority", 105, 277, { align: "center" });
      doc.text("This is a computer-generated invoice and does not require a signature.", 105, 282, { align: "center" });
      
      // Return the document
      return doc;
    } catch (error) {
      console.error("Error generating bill:", error);
      setSnackbar?.({
        open: true,
        message: "Failed to generate bill: " + error.message,
        severity: "error"
      });
      return null;
    } finally {
      setGeneratingBill(false);
    }
  };

  const handleViewBill = (order) => {
    if (order.billing_details?.doc?.data) {
      try {
        const base64Data = order.billing_details.doc.data;
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: order.billing_details.doc.type || 'application/pdf' });
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, '_blank');
      } catch (error) {
        console.error("Error viewing stored bill:", error);
        setSnackbar?.({
          open: true,
          message: "Failed to view bill: " + error.message,
          severity: "error"
        });
      }
    }
  };

  const handleDownloadBill = (order) => {
    if (order.billing_details?.doc?.data) {
      try {
        const base64Data = order.billing_details.doc.data;
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: order.billing_details.doc.type || 'application/pdf' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = order.billing_details.doc.name || `invoice-${order.id || order._id}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error("Error downloading stored bill:", error);
        setSnackbar?.({
          open: true,
          message: "Failed to download bill: " + error.message,
          severity: "error"
        });
      }
    }
  };

  const handleGenerateBill = (order) => {
    setGeneratingBill(true);
    try {
      const doc = generateBill(order);
      if (doc) {
        doc.save(`invoice-${order.id || order._id}.pdf`);
        setSnackbar?.({
          open: true,
          message: "Bill generated and downloaded successfully",
          severity: "success"
        });
      }
    } catch (error) {
      console.error("Error generating bill:", error);
      setSnackbar?.({
        open: true,
        message: "Failed to generate bill: " + error.message,
        severity: "error"
      });
    } finally {
      setGeneratingBill(false);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
        }
      }}
    >
      <DialogTitle sx={{ 
        bgcolor: 'primary.main', 
        color: 'white',
        py: 2
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <History sx={{ mr: 2 }} />
          <Typography variant="h6">Order History</Typography>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 0 }}>
        {orders.length === 0 ? (
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center',
            justifyContent: 'center', 
            py: 8
          }}>
            <History sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No previous orders found
            </Typography>
            <Typography color="text.secondary" variant="body2">
              Your order history will appear here once you place orders
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {orders.map((order) => (
              <Box 
                key={order.id || order._id} 
                component={Paper} 
                elevation={0}
                sx={{ 
                  mb: 2, 
                  mx: 2, 
                  mt: 2, 
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <Box sx={{ 
                  bgcolor: 'background.default', 
                  px: 3, 
                  py: 2,
                  borderBottom: '1px solid',
                  borderBottomColor: 'divider'
                }}>
                  <Grid container alignItems="center" spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        Order ID: <Box component="span" sx={{ color: 'primary.main' }}>{order.id || order._id}</Box>
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Date: {new Date(order.order_date).toLocaleString()}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                      <Chip 
                        label={order.order_status || "N/A"} 
                        color={
                          order.order_status === "DELIVERED" ? "success" : 
                          order.order_status === "IN_PROGRESS" ? "info" :
                          "default"
                        }
                        size="small"
                        sx={{ fontWeight: 500 }}
                      />
                      {order.billing_details?.final_total?.grand_total && (
                        <Typography variant="body2" sx={{ mt: 1, fontWeight: 500 }}>
                          Total: ₹{parseFloat(order.billing_details?.final_total?.grand_total).toFixed(2)}
                        </Typography>
                      )}
                    </Grid>
                  </Grid>
                </Box>

                <Box sx={{ px: 3, py: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Order Items:
                  </Typography>
                  <Box sx={{ 
                    maxHeight: '150px', 
                    overflowY: 'auto',
                    mb: 2,
                    px: 2,
                    py: 1,
                    bgcolor: 'background.default',
                    borderRadius: 1
                  }}>
                    {(order.order_items || []).map((item, idx) => {
                      const med = medicineDetailsMap[item.medicine_id] || {
                        name: item.medicine_name || "Unknown Medicine",
                      };
                      return (
                        <Grid container key={idx} spacing={1} sx={{ 
                          py: 0.75,
                          borderBottom: idx < order.order_items.length - 1 ? '1px solid' : 'none',
                          borderBottomColor: 'divider'
                        }}>
                          <Grid item xs={6}>
                            <Typography variant="body2">{med.name}</Typography>
                          </Grid>
                          <Grid item xs={2}>
                            <Typography variant="body2">
                              Qty: {item.approved_quantity || item.requested_quantity}
                            </Typography>
                          </Grid>
                          <Grid item xs={4} sx={{ textAlign: 'right' }}>
                            <Typography variant="body2">
                              ₹{parseFloat(item.unit_price || 0).toFixed(2)} x {item.approved_quantity || item.requested_quantity} = 
                              ₹{(parseFloat(item.unit_price || 0) * (item.approved_quantity || item.requested_quantity)).toFixed(2)}
                            </Typography>
                          </Grid>
                        </Grid>
                      );
                    })}
                  </Box>
                
                  <Box sx={{ 
                    display: 'flex', 
                    flexWrap: 'wrap',
                    gap: 2, 
                    justifyContent: 'flex-end',
                    pt: 1,
                    borderTop: '1px solid',
                    borderColor: 'divider'
                  }}>
                    {order.billing_details?.doc?.data ? (
                      <>
                        <Button 
                          variant="outlined" 
                          size="small" 
                          onClick={() => handleViewBill(order)}
                          startIcon={<i className="fas fa-eye"></i>}
                        >
                          View Bill
                        </Button>
                        <Button 
                          variant="outlined" 
                          size="small" 
                          onClick={() => handleDownloadBill(order)}
                          startIcon={<i className="fas fa-download"></i>}
                        >
                          Download Bill
                        </Button>
                      </>
                    ) : (
                      <>
                        {/* <Button
                          variant="contained"
                          size="small"
                          color="primary"
                          onClick={() => handleGenerateBill(order)}
                          startIcon={<i className="fas fa-file-pdf"></i>}
                          disabled={generatingBill}
                        >
                          {generatingBill ? "Generating..." : "Generate Bill"}
                        </Button> */}
                        <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
                          No saved bill available.
                        </Typography>
                      </>
                    )}
                  </Box>
                </Box>
              </Box>
            ))}
          </List>
        )}
      </DialogContent>
      <DialogActions sx={{ py: 2, px: 3 }}>
        <Button onClick={onClose} variant="contained" sx={{ minWidth: 100 }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ActiveOffersScroll = () => {
  const [activeOffers, setActiveOffers] = useState([]);

  useEffect(() => {
    const fetchActiveOffers = async () => {
      try {
        const response = await fetch('http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/offers/active/true');
        const data = await response.json();
        setActiveOffers(data);
      } catch (error) {
        console.error('Error fetching active offers:', error);
      }
    };

    fetchActiveOffers();
  }, []);

  return (
    <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 1, mb: 2 }}>
      {activeOffers.length > 0 ? (
        <Marquee>
          {activeOffers.map((offer, index) => (
            <Typography key={index} variant="body1" sx={{ mx: 2 }}>
              {/* {offer.title} - {offer.logic} */}
              {offer.title}
            </Typography>
          ))}
        </Marquee>
      ) : (
        <Typography variant="body1" align="center">
          No active offers at the moment.
        </Typography>
      )}
    </Box>
  );
};

const PatientDashboard = ({ onLogout, user }) => {
  const [medicines, setMedicines] = useState([]);
  const [filteredMedicines, setFilteredMedicines] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [medicineDetailsMap, setMedicineDetailsMap] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [patient] = useState({ name: "Neha", id: "688219b1e7154df177b6c3ac" });
  const [currentUser, setCurrentUser] = useState(user);
   const [open, setOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const accountMenuOpen = Boolean(anchorEl);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const handleFeedbackOpen = () => setIsFeedbackOpen(true);
  const handleFeedbackClose = () => setIsFeedbackOpen(false);
 


  const handleAccountMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleAccountMenuClose = () => setAnchorEl(null);
 
  const handleSignOut = () => {
    // localStorage.removeItem("authToken");
    window.location.href = "/dashboard";
  };

  // Offers state
  const [offers, setOffers] = useState([]);
  const [selectedOffer, setSelectedOffer] = useState(null);

  // Prescription upload dialog and prescription data for entire order
  const [isPrescriptionOpen, setIsPrescriptionOpen] = useState(false);
  const [prescription, setPrescription] = useState(null);

  // Fetch medicines
  const fetchMedicines = useCallback(async () => {
    try {
      const response = await axios.get(MEDICINE_ENDPOINTS.GET_ALL);
      const medicinesData = response.data || [];
      setMedicines(medicinesData);
      
      // Removed price range calculation
    } catch {
      setSnackbar({ open: true, message: "Failed to load medicines", severity: "error" });
      setMedicines([]);
    }
  }, []);

  // Fetch offers once
 // Fetch offers once
useEffect(() => {
  axios
    .get(`${BASE_URL}/offers/active/true`)
    .then((res) => setOffers(res.data || []))
    .catch(() => setOffers([]));
}, []);

  // Fetch medicine details by IDs to get their names for order history display
  const fetchMedicineDetailsByIds = useCallback(
    async (medicineIds) => {
      const uniqueIds = [...new Set(medicineIds)];
      const newDetailsMap = { ...medicineDetailsMap };
      await Promise.all(
        uniqueIds.map(async (id) => {
          if (!newDetailsMap[id]) {
            try {
              const res = await axios.get(MEDICINE_ENDPOINTS.GET_BY_ID(id));
              newDetailsMap[id] = res.data.medicine || res.data || { name: "Unknown Medicine" };
            } catch {
              newDetailsMap[id] = { name: "Unknown Medicine" };
            }
          }
        })
      );
      setMedicineDetailsMap(newDetailsMap);
    },
    [medicineDetailsMap]
  );

  // Fetch orders and load medicine details for them
  const fetchOrders = useCallback(async () => {
    try {
      const response = await axios.get(ORDER_ENDPOINTS.GET_BY_PATIENT(user.id));
      const ordersData = response.data || [];
      setOrders(ordersData);

      // Extract all medicine IDs from orders
      const allMedicineIds = [];
      ordersData.forEach((order) => {
        order.order_items?.forEach((item) => {
          if (item.medicine_id) allMedicineIds.push(item.medicine_id);
        });
      });

      if (allMedicineIds.length > 0) {
        await fetchMedicineDetailsByIds(allMedicineIds);
      }
    } catch {
      setOrders([]);
    }
  }, [user.id, fetchMedicineDetailsByIds]);

  useEffect(() => {
    fetchMedicines();
    fetchOrders();
  }, [fetchMedicines, fetchOrders]);

  // Filter medicines by category, search query, and price range
  useEffect(() => {
    let temp = [...medicines];
    
    // Filter by category
    if (categoryFilter !== "All") {
      temp = temp.filter(
        (m) => (m.category || m.medicine?.category || "").toLowerCase() === categoryFilter.toLowerCase()
      );
    }
    
    // Filter by search query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.trim().toLowerCase();
      temp = temp.filter((m) => {
        const name = (m.name || m.medicine?.name || "").toLowerCase();
        const generic = (m.genericName || "").toLowerCase();
        const category = (m.category || m.medicine?.category || "").toLowerCase();
        return name.includes(q) || generic.includes(q) || category.includes(q);
      });
    }
    setFilteredMedicines(temp);
  }, [categoryFilter, searchQuery, medicines]);

  const categories = ["All", ...new Set(medicines.map((m) => m.category || m.medicine?.category).filter(Boolean))];

  // Add to cart (no immediate prescription upload)
  const addToCart = (medicine, quantity) => {
    const stockInfo = getStockStatus(medicine);
    if (!stockInfo.isAvailable) {
      setSnackbar({
        open: true,
        message: "This medicine is out of stock",
        severity: "error",
      });
      return;
    }
    const existingItem = cartItems.find((item) => item.id === medicine.id);
    if (existingItem) {
      setCartItems(
        cartItems.map((item) =>
          item.id === medicine.id ? { ...item, quantity: item.quantity + quantity } : item
        )
      );
    } else {
      setCartItems([...cartItems, { ...medicine, quantity }]);
    }
    setSnackbar({
      open: true,
      message: `${medicine.medicine?.name || medicine.name} added to cart`,
      severity: "success",
    });
  };

  // Update cart quantity
  const updateCartQuantity = (medicineId, newQuantity) => {
    setCartItems(cartItems.map((item) => (item.id === medicineId ? { ...item, quantity: newQuantity } : item)));
  };

  // Remove from cart
  const removeFromCart = (medicineId) => {
    setCartItems(cartItems.filter((item) => item.id !== medicineId));
  };

  // Handle prescription upload
  const handlePrescriptionUpload = (presc) => {
    setPrescription(presc);
    setSnackbar({
      open: true,
      message: `Prescription uploaded: ${presc.document.name}`,
      severity: "success",
    });
  };

  // Place order with single prescription object
  const placeOrder = async ({
    eligibleOffer,
    offerDiscount,
    discountedSubtotal,
    cgst,
    sgst,
    total_gst,
    grand_total,
  }) => {
    try {
      const order_items = cartItems.map((item) => ({
        medicine_id: item.id,
        requested_quantity: item.quantity,
        approved_quantity: item.quantity,
        unit_price: item.medicine?.price || item.price,
        total_requested_price: (item.medicine?.price || item.price) * item.quantity,
        total_approved_price: (item.medicine?.price || item.price) * item.quantity,
      }));

      const orderData = {
        ordered_by: user.id,
        order_date: new Date().toISOString(),
        order_items,
        billing_details: {
          subtotal_requested: order_items.reduce((sum, i) => sum + i.total_requested_price, 0),
          subtotal_approved: discountedSubtotal,
          applied_offers: eligibleOffer
            ? [
                {
                  offer_id: eligibleOffer._id || eligibleOffer.id,
                  discount_amount: parseFloat(offerDiscount.toFixed(2)),
                  discount_type: eligibleOffer.discountType,
                  ...(eligibleOffer.discountType.toUpperCase() === "Percentage"
                    ? { discount_percentage: eligibleOffer.discountValue }
                    : { discount_flat: eligibleOffer.discountValue }),
                },
              ]
            : [],
          total_amount_approved: discountedSubtotal,
          gst_calculation: {
            gst_rate: 0.18,
            gst_type: "CGST/SGST",
            cgst_amount: cgst,
            sgst_amount: sgst,
            total_gst_amount: total_gst,
          },
          final_total: {
            subtotal_after_discount: discountedSubtotal,
            gst_total: total_gst,
            grand_total,
          },
          approval_status: "Pending",
          payment_status: "Pending",
        },
        prescription: prescription || null,
        order_status: "ORDER PLACED",
        order_tracking: {
          stage_history: [{ stage: "Order Placed", timestamp: new Date().toISOString() }],
        },
      };

      await axios.post(`${BASE_URL}/orders/create`, orderData, { headers: { "Content-Type": "application/json" } });

      // Update stock after order
      for (const item of cartItems) {
        try {
          const currentMedicine = medicines.find((m) => m.id === item.id);
          const currentStock = Math.max(currentMedicine?.totalStock || 0, currentMedicine?.currentStock || 0);
          const newStock = currentStock - item.quantity;
          await axios.put(MEDICINE_ENDPOINTS.UPDATE_STOCK(item.id, newStock));
        } catch {
          console.warn(`Failed to update stock for medicine ${item.id}`);
        }
      }

      setCartItems([]);
      setCurrentUser(user)
      setIsCartOpen(false);
      setSnackbar({ open: true, message: "Order placed successfully!", severity: "success" });
      fetchMedicines();
      fetchOrders();
      setSelectedOffer(null);
      setPrescription(null);
    } catch (error) {
      console.error("Failed to place order:", error);
      setSnackbar({ open: true, message: "Failed to place order. Please try again.", severity: "error" });
    }
  };

  return (
    <Box>
      <AppBar position="static" sx={{ mb: 1 }}>
        <Toolbar>
          <LocalPharmacy sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            HealthSure Pharmacy
          </Typography>
          <IconButton color="inherit" onClick={() => setIsOrderHistoryOpen(true)}>
            <History />
          </IconButton>
          {/* <IconButton color="inherit">
            <Notifications />
          </IconButton> */}
          <IconButton color="inherit" onClick={handleFeedbackOpen} title="Give Feedback">
            <Badge color="error">
              <FeedbackIcon />
            </Badge>
          </IconButton>
          <FeedbackFormDialog 
            open={isFeedbackOpen} 
            onClose={handleFeedbackClose} 
            user={user.id || ""} 
            />

         <IconButton
            color="inherit"
            onClick={handleAccountMenuOpen}
            size="small"
            aria-controls={accountMenuOpen ? "account-menu" : undefined}
            aria-haspopup="true"
            aria-expanded={accountMenuOpen ? "true" : undefined}
            title={user?.firstname || "Account"}
          >
            <Avatar
              alt={user?.firstName || "U"}
              src={user?.profilePic || ""}
              sx={{ width: 32, height: 32 }}
            >
              {!user?.profilePic && user?.firstName
                ? user.firstName.charAt(0).toUpperCase()
                : ""}
            </Avatar>
          </IconButton>
 
          <AccountMenu
          anchorEl={anchorEl}
          open={accountMenuOpen}
          onClose={handleAccountMenuClose}
          onLogout={onLogout}
          user={user}
          />
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ pt: 1 }}>
        <ActiveOffersScroll />
        <Paper sx={{ p: 1.5, mb: 1.5, borderRadius: 1, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.main', mb: 0.6, fontSize: '0.85rem' }}>
                Search Medicines
              </Typography>
              <TextField
                fullWidth
                placeholder="Search by name, category, or generic name..."
                value={searchQuery}
                size="small"
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: "text.secondary" }} />,
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1.5,
                    height: '40px',
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'primary.light',
                    },
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={6} sx={{ display: 'flex',  justifyContent: 'flex-end' }}>
              <Box sx={{ width: { xs: '100%', md: '40%' } }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, ml:-10,width: '200px', color: 'primary.main', mb: 0.6, fontSize: '0.85rem', textAlign: 'right', pr: 1 }}>
                  Filter by Category
                </Typography>
                <Autocomplete
                options={categories}
                value={categoryFilter}
                onChange={(_, newValue) => setCategoryFilter(newValue || "All")}
                renderInput={(params) => (
                  <TextField {...params} placeholder="Select category" size="small" />
                )}
                isOptionEqualToValue={(option, value) => option === value}
                size="small"
                sx={{ 
                  width: "200px",
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1.5,
                    height: '40px'
                  }
                }}
              />
              </Box>
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", mt: 3 }}>
          {filteredMedicines.map((medicine) => (
            <MedicineCard key={medicine.id} medicine={medicine} onAddToCart={addToCart} cartItems={cartItems} />
          ))}
        </Box>

        {filteredMedicines.length === 0 && (
          <Paper sx={{ p: 4, textAlign: "center", mt: 3 }}>
            <Typography variant="h6" color="text.secondary">
              No medicines found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your search or filter criteria
            </Typography>
          </Paper>
        )}
      </Container>

      <Fab color="primary" sx={{ position: "fixed", bottom: 20, right: 20 }} onClick={() => setIsCartOpen(true)}>
        <Badge badgeContent={cartItems.length} color="error">
          <ShoppingCart />
                                                                                                                                                                                 </Badge>
      </Fab>

      <ShoppingCartDialog
        open={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onPlaceOrder={placeOrder}
        offers={offers}
        selectedOffer={selectedOffer}
        onSelectOffer={setSelectedOffer}
        prescription={prescription}
        onOpenPrescriptionUpload={() => setIsPrescriptionOpen(true)}
      />

      <OrderHistoryDialog
        open={isOrderHistoryOpen}
        onClose={() => setIsOrderHistoryOpen(false)}
        orders={orders}
        medicineDetailsMap={medicineDetailsMap}
        setSnackbar={setSnackbar}
      />

      <PrescriptionUploadDialog
        open={isPrescriptionOpen}
        onClose={() => setIsPrescriptionOpen(false)}
        onUpload={handlePrescriptionUpload}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PatientDashboard;
