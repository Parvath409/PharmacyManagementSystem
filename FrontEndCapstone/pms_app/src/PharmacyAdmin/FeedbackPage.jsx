import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Container,
  Typography,
  Box,
  Rating,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
} from '@mui/material';
import { format } from 'date-fns';

function FeedbackManagement() {
  const [feedbacksWithCustomers, setFeedbacksWithCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const fetchFeedbacksAndCustomers = async () => {
      try {
        setLoading(true);

        const feedbackResponse = await fetch(
          'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/feedbacks'
        );

        if (!feedbackResponse.ok) {
          throw new Error('Failed to fetch feedbacks');
        }

        const feedbacks = await feedbackResponse.json();

        const feedbacksWithCustomerDetails = await Promise.all(
          feedbacks.map(async (feedback) => {
            try {
              const customerResponse = await fetch(
                `http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/patients/id/${feedback.userId}`
              );

              if (!customerResponse.ok) {
                console.warn(`Failed to fetch customer details for user ${feedback.userId}`);
                return { ...feedback, customer: null };
              }

              const customerData = await customerResponse.json();
              return {
                ...feedback,
                customer: customerData,
              };
            } catch (err) {
              console.warn(`Error fetching customer details for user ${feedback.userId}:`, err);
              return { ...feedback, customer: null };
            }
          })
        );

        setFeedbacksWithCustomers(feedbacksWithCustomerDetails);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbacksAndCustomers();
  }, []);

  const handleOpenCustomerDetails = (customer) => {
    setSelectedCustomer(customer);
  };

  const handleCloseCustomerDetails = () => {
    setSelectedCustomer(null);
  };

  if (loading) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Box sx={{ p: 3, mt: -3, ml: -30 }}>
      <Container>
        <Box my={4}>
          <Typography variant="h4" gutterBottom>
            Customer Feedbacks
          </Typography>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Customer Name</TableCell>
                  <TableCell>Rating</TableCell>
                  <TableCell>Comment</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {feedbacksWithCustomers.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell>
                      {item.customer
                        ? `${item.customer.first_name} ${item.customer.last_name}`
                        : 'Unknown Customer'}
                    </TableCell>
                    <TableCell>
                      <Rating value={item.rating} readOnly precision={0.5} />
                    </TableCell>
                    <TableCell>{item.comment}</TableCell>
                    <TableCell>{format(new Date(item.createdAt), 'PPpp')}</TableCell>
                    <TableCell>
                      {item.customer && (
                        <Typography
                          color="primary"
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleOpenCustomerDetails(item.customer)}
                        >
                          View Customer
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Customer Details Dialog */}
          <Dialog
            open={!!selectedCustomer}
            onClose={handleCloseCustomerDetails}
            maxWidth="md"
            fullWidth
          >
            {selectedCustomer && (
              <>
                <DialogTitle>Customer Details</DialogTitle>
                <DialogContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="h6">Personal Information</Typography>
                      <Typography>
                        Name: {selectedCustomer.first_name} {selectedCustomer.last_name}
                      </Typography>
                      <Typography>Email: {selectedCustomer.email}</Typography>
                      <Typography>Phone: {selectedCustomer.phone_number}</Typography>
                      <Typography>Gender: {selectedCustomer.gender}</Typography>
                      <Typography>
                        Date of Birth: {format(new Date(selectedCustomer.date_of_birth), 'PP')}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="h6">Address</Typography>
                      <Typography>Street: {selectedCustomer.address.street}</Typography>
                      <Typography>City: {selectedCustomer.address.city}</Typography>
                      <Typography>State: {selectedCustomer.address.state}</Typography>
                      <Typography>Postal Code: {selectedCustomer.address.postal_code}</Typography>
                    </Grid>
                  </Grid>
                </DialogContent>
              </>
            )}
          </Dialog>

          {/* No Feedbacks Message */}
          {feedbacksWithCustomers.length === 0 && (
            <Box mt={4} textAlign="center">
              <Typography variant="body1">No feedbacks available</Typography>
            </Box>
          )}
        </Box>
      </Container>
    </Box>
  );
}

export default function FeedbackPage() {
  return <FeedbackManagement />;
}
