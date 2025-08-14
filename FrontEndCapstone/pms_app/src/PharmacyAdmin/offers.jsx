// import React, { useState, useEffect } from 'react';
// import {
//   Box,
//   Typography,
//   Button,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Paper,
//   IconButton,
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   TextField,
//   Switch,
//   FormControlLabel,
//   Grid,
//   MenuItem,
//   Chip,
//   TablePagination,
//   Alert,
//   Snackbar,
// } from '@mui/material';
// import { Add as AddIcon, Edit as EditIcon } from '@mui/icons-material';
// import axios from 'axios';

// function OffersManagement() {
//   const [offers, setOffers] = useState([]);
//   const [openDialog, setOpenDialog] = useState(false);
//   const [currentOffer, setCurrentOffer] = useState({
//     title: '',
//     discountType: '',
//     discountValue: '',
//     cumulative: false,
//     offerActive: true,
//     logic: '',
//     eligibility_criteria: {
//       minOrderAmount: '',
//     },
//   });
//   const [isEditing, setIsEditing] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

//   // Pagination state
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(5);

//   const BASE_URL = 'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/offers';

//   // Show snackbar message
//   const showMessage = (message, severity = 'info') => {
//     setSnackbar({ open: true, message, severity });
//   };

//   // Fetch offers from backend
//   const fetchOffers = async () => {
//     try {
//       setLoading(true);
//       const response = await axios.get(BASE_URL);
//       setOffers(response.data);
//       console.log('Fetched offers:', response.data);
//     } catch (error) {
//       console.error('Failed to fetch offers', error);
//       showMessage('Failed to fetch offers', 'error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchOffers();
//   }, []);

//   // Open dialog to add or edit offer - with proper normalization
//   const handleOpenDialog = (offer = null) => {
//     if (offer) {
//       // Normalize the offer data to prevent undefined values
//       setCurrentOffer({
//         title: offer.title || '',
//         discountType: offer.discountType || '',
//         discountValue: offer.discountValue || '',
//         cumulative: Boolean(offer.cumulative),
//         offerActive: Boolean(offer.offerActive),
//         logic: offer.logic || '',
//         eligibility_criteria: {
//           minOrderAmount: offer.eligibility_criteria?.minOrderAmount || '',
//         },
//         _id: offer._id,
//       });
//       setIsEditing(true);
//     } else {
//       setCurrentOffer({
//         title: '',
//         discountType: '',
//         discountValue: '',
//         cumulative: false,
//         offerActive: true,
//         logic: '',
//         eligibility_criteria: {
//           minOrderAmount: '',
//         },
//       });
//       setIsEditing(false);
//     }
//     setOpenDialog(true);
//   };

//   // Save offer (create or update)
//   const handleSaveOffer = async () => {
//     try {
//       if (!currentOffer.title.trim() || !currentOffer.discountType || !currentOffer.discountValue || !currentOffer.logic.trim()) {
//         showMessage('Please fill all required fields', 'warning');
//         return;
//       }

//       setLoading(true);
//       let response;
      
//       if (isEditing) {
//         response = await axios.put(`${BASE_URL}/${currentOffer._id}`, currentOffer);
//       } else {
//         response = await axios.post(BASE_URL, currentOffer);
//       }
      
//       console.log('Save response:', response.data);
//       await fetchOffers();
//       setOpenDialog(false);
//       showMessage(isEditing ? 'Offer updated successfully' : 'Offer created successfully', 'success');
//     } catch (error) {
//       console.error('Failed to save offer', error);
//       showMessage('Error saving offer: ' + (error.response?.data?.message || error.message), 'error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Toggle offer active status - FIXED VERSION
//   const handleToggleOfferStatus = async (offer) => {
//     try {
//       setLoading(true);
//       const newStatus = !offer.offerActive;

//       //console.log(`Toggling offer ${offer._id} status from ${offer.offerActive} to ${newStatus}`);
//       //alert(`Toggling offer ${offer._id} status from ${offer.offerActive} to ${newStatus}`);
//       // Method 1: Try PATCH first (as per your controller)
//       try {
//         const response = await axios.patch(`${BASE_URL}/${offer._id}/status`, null, {
//           params: { active: newStatus },
//         });
//         console.log('PATCH Toggle response:', response.data);
//         await fetchOffers();
//         showMessage(`Offer ${newStatus ? 'activated' : 'deactivated'} successfully`, 'success');
//         return;
//       } catch (patchError) {
//         console.warn('PATCH method failed, trying PUT method:', patchError);
        
//         // Method 2: Fallback to PUT with full object update
//         const updatedOffer = {
//           ...offer,
//           offerActive: newStatus,
//         };
        
//         const response = await axios.put(`${BASE_URL}/${offer._id}`, updatedOffer);
//         console.log('PUT Toggle response:', response.data);
//         await fetchOffers();
//         showMessage(`Offer ${newStatus ? 'activated' : 'deactivated'} successfully`, 'success');
//       }
//     } catch (error) {
//       console.error('Failed to toggle offer status', error);
//       showMessage('Error toggling offer status: ' + (error.response?.data?.message || error.message), 'error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Pagination handlers
//   const handleChangePage = (event, newPage) => {
//     setPage(newPage);
//   };

//   const handleChangeRowsPerPage = (event) => {
//     setRowsPerPage(parseInt(event.target.value, 10));
//     setPage(0);
//   };

//   // Get current page offers
//   const paginatedOffers = offers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

//   return (
//     <Box sx={{ p: 3, mt: -3, ml: -30 }}>
//       <Typography variant="h4" gutterBottom>
//         Offers Management
//       </Typography>
//       <Button
//         variant="contained"
//         startIcon={<AddIcon />}
//         onClick={() => handleOpenDialog()}
//         sx={{ mb: 2 }}
//         disabled={loading}
//       >
//         Add New Offer
//       </Button>
      
//       <TableContainer component={Paper}>
//         <Table>
//           <TableHead>
//             <TableRow>
//               <TableCell>Title</TableCell>
//               <TableCell>Discount Type</TableCell>
//               <TableCell>Discount Value</TableCell>
//               <TableCell>Status</TableCell>
//               <TableCell>Actions</TableCell>
//             </TableRow>
//           </TableHead>
//           <TableBody>
//             {paginatedOffers.map((offer) => (
//               <TableRow key={offer._id}>
//                 <TableCell>{offer.title}</TableCell>
//                 <TableCell>
//                   {offer.discountType === 'percentage'
//                     ? 'Percentage'
//                     : offer.discountType === 'fixed_amount'
//                     ? 'Fixed Amount'
//                     : offer.discountType}
//                 </TableCell>
//                 <TableCell>
//                   {offer.discountValue}
//                   {offer.discountType === 'percentage' ? '%' : '₹'}
//                 </TableCell>
//                 <TableCell>
//                   <Chip
//                     label={offer.offerActive ? 'Active' : 'Inactive'}
//                     color={offer.offerActive ? 'success' : 'error'}
//                     size="small"
//                   />
//                 </TableCell>
//                 <TableCell>
//                   <IconButton 
//                     color="primary" 
//                     onClick={() => handleOpenDialog(offer)}
//                     disabled={loading}
//                   >
//                     <EditIcon />
//                   </IconButton>
//                   <Button
//                     variant="outlined"
//                     size="small"
//                     color={offer.offerActive ? 'error' : 'success'}
//                     onClick={() => handleToggleOfferStatus(offer)}
//                     sx={{ ml: 1 }}
//                     disabled={loading}
//                   >
//                     {offer.offerActive ? 'Deactivate' : 'Activate'}
//                   </Button>
//                 </TableCell>
//               </TableRow>
//             ))}
//             {paginatedOffers.length === 0 && (
//               <TableRow>
//                 <TableCell colSpan={5} align="center">
//                   {loading ? 'Loading...' : 'No offers found.'}
//                 </TableCell>
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>
//         <TablePagination
//           component="div"
//           count={offers.length}
//           page={page}
//           onPageChange={handleChangePage}
//           rowsPerPage={rowsPerPage}
//           onRowsPerPageChange={handleChangeRowsPerPage}
//           rowsPerPageOptions={[5, 10, 25, 50]}
//         />
//       </TableContainer>

//       {/* Offer Dialog */}
//       <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
//         <DialogTitle>{isEditing ? 'Edit Offer' : 'Add New Offer'}</DialogTitle>
//         <DialogContent>
//           <Grid container spacing={2} sx={{ mt: 1 }}>
//             <Grid item xs={12}>
//               <TextField
//                 fullWidth
//                 label="Title"
//                 value={currentOffer.title}
//                 onChange={(e) =>
//                   setCurrentOffer({
//                     ...currentOffer,
//                     title: e.target.value,
//                   })
//                 }
//                 required
//               />
//             </Grid>
//             <Grid item xs={6}>
//               <TextField
//                 select
//                 fullWidth
//                 label="Discount Type"
//                 value={currentOffer.discountType}
//                 onChange={(e) =>
//                   setCurrentOffer({
//                     ...currentOffer,
//                     discountType: e.target.value,
//                   })
//                 }
//                 required
//               >
//                 <MenuItem value="percentage">Percentage</MenuItem>
//                 <MenuItem value="fixed_amount">Fixed Amount</MenuItem>
//               </TextField>
//             </Grid>
//             <Grid item xs={6}>
//               <TextField
//                 fullWidth
//                 label="Discount Value"
//                 type="number"
//                 value={currentOffer.discountValue}
//                 onChange={(e) =>
//                   setCurrentOffer({
//                     ...currentOffer,
//                     discountValue: e.target.value,
//                   })
//                 }
//                 required
//               />
//             </Grid>
//             <Grid item xs={6}>
//               <TextField
//                 fullWidth
//                 label="Minimum Order Amount"
//                 type="number"
//                 value={currentOffer.eligibility_criteria.minOrderAmount}
//                 onChange={(e) =>
//                   setCurrentOffer({
//                     ...currentOffer,
//                     eligibility_criteria: {
//                       ...currentOffer.eligibility_criteria,
//                       minOrderAmount: e.target.value,
//                     },
//                   })
//                 }
//               />
//             </Grid>
//             <Grid item xs={12}>
//               <TextField
//                 fullWidth
//                 label="Offer Logic"
//                 multiline
//                 rows={3}
//                 value={currentOffer.logic}
//                 onChange={(e) =>
//                   setCurrentOffer({
//                     ...currentOffer,
//                     logic: e.target.value,
//                   })
//                 }
//                 required
//               />
//             </Grid>
//             <Grid item xs={12}>
//               <FormControlLabel
//                 control={
//                   <Switch
//                     checked={Boolean(currentOffer.cumulative)}
//                     onChange={(e) =>
//                       setCurrentOffer({
//                         ...currentOffer,
//                         cumulative: e.target.checked,
//                       })
//                     }
//                   />
//                 }
//                 label="Cumulative Offer"
//               />
//               <FormControlLabel
//                 control={
//                   <Switch
//                     checked={Boolean(currentOffer.offerActive)}
//                     onChange={(e) =>
//                       setCurrentOffer({
//                         ...currentOffer,
//                         offerActive: e.target.checked,
//                       })
//                     }
//                   />
//                 }
//                 label="Offer Active"
//               />
//             </Grid>
//           </Grid>
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={() => setOpenDialog(false)} disabled={loading}>
//             Cancel
//           </Button>
//           <Button 
//             onClick={handleSaveOffer} 
//             color="primary" 
//             variant="contained"
//             disabled={loading}
//           >
//             {loading ? 'Saving...' : 'Save Offer'}
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Snackbar for messages */}
//       <Snackbar
//         open={snackbar.open}
//         autoHideDuration={6000}
//         onClose={() => setSnackbar({ ...snackbar, open: false })}
//       >
//         <Alert 
//           onClose={() => setSnackbar({ ...snackbar, open: false })} 
//           severity={snackbar.severity}
//           sx={{ width: '100%' }}
//         >
//           {snackbar.message}
//         </Alert>
//       </Snackbar>
//     </Box>
//   );
// }

// export default OffersManagement;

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
  Switch,
  FormControlLabel,
  Grid,
  MenuItem,
  Chip,
  TablePagination,
  Alert,
  Snackbar,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon } from '@mui/icons-material';
import axios from 'axios';

function OffersManagement() {
  const [offers, setOffers] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentOffer, setCurrentOffer] = useState({
    title: '',
    discountType: '',
    discountValue: '',
    cumulative: false,
    offerActive: true,
    logic: '',
    eligibility_criteria: {
      minOrderAmount: '',
    },
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [discountTypeFilter, setDiscountTypeFilter] = useState('all');

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const BASE_URL = 'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/offers';

  const showMessage = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const fetchOffers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(BASE_URL);
      setOffers(response.data);
    } catch (error) {
      showMessage('Failed to fetch offers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleOpenDialog = (offer = null) => {
    if (offer) {
      setCurrentOffer({
        title: offer.title || '',
        discountType: offer.discountType || '',
        discountValue: offer.discountValue || '',
        cumulative: Boolean(offer.cumulative),
        offerActive: Boolean(offer.offerActive),
        logic: offer.logic || '',
        eligibility_criteria: {
          minOrderAmount: offer.eligibility_criteria?.minOrderAmount || '',
        },
        _id: offer._id,
      });
      setIsEditing(true);
    } else {
      setCurrentOffer({
        title: '',
        discountType: '',
        discountValue: '',
        cumulative: false,
        offerActive: true,
        logic: '',
        eligibility_criteria: {
          minOrderAmount: '',
        },
      });
      setIsEditing(false);
    }
    setOpenDialog(true);
  };

  const handleSaveOffer = async () => {
    try {
      if (!currentOffer.title.trim() || !currentOffer.discountType || !currentOffer.discountValue || !currentOffer.logic.trim()) {
        showMessage('Please fill all required fields', 'warning');
        return;
      }

      setLoading(true);
      let response;

      if (isEditing) {
        response = await axios.put(`${BASE_URL}/${currentOffer._id}`, currentOffer);
      } else {
        response = await axios.post(BASE_URL, currentOffer);
      }

      await fetchOffers();
      setOpenDialog(false);
      showMessage(isEditing ? 'Offer updated successfully' : 'Offer created successfully', 'success');
    } catch (error) {
      showMessage('Error saving offer: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleOfferStatus = async (offer) => {
    try {
      setLoading(true);
      const newStatus = !offer.offerActive;

      try {
        await axios.patch(`${BASE_URL}/${offer._id}/status`, null, {
          params: { active: newStatus },
        });
      } catch (patchError) {
        const updatedOffer = { ...offer, offerActive: newStatus };
        await axios.put(`${BASE_URL}/${offer._id}`, updatedOffer);
      }

      await fetchOffers();
      showMessage(`Offer ${newStatus ? 'activated' : 'deactivated'} successfully`, 'success');
    } catch (error) {
      showMessage('Error toggling offer status: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Filtering
  const filteredOffers = offers.filter((offer) => {
    const matchesSearch = offer.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || offer.offerActive === (statusFilter === 'active');
    const matchesDiscountType = discountTypeFilter === 'all' || offer.discountType === discountTypeFilter;
    return matchesSearch && matchesStatus && matchesDiscountType;
  });

  const paginatedOffers = filteredOffers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box sx={{ p: 3, mt: -3, ml: -30 }}>
      <Typography variant="h4" gutterBottom>
        Offers Management
      </Typography>

      {/* Filter section */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          label="Search by Title"
          variant="outlined"
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <TextField
          select
          label="Status"
          variant="outlined"
          size="small"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <MenuItem value="all">All</MenuItem>
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="inactive">Inactive</MenuItem>
        </TextField>

        <TextField
          select
          label="Discount Type"
          variant="outlined"
          size="small"
          value={discountTypeFilter}
          onChange={(e) => setDiscountTypeFilter(e.target.value)}
        >
          <MenuItem value="all">All</MenuItem>
          <MenuItem value="percentage">Percentage</MenuItem>
          <MenuItem value="fixed_amount">Fixed Amount</MenuItem>
        </TextField>
      </Box>

      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={() => handleOpenDialog()}
        sx={{ mb: 2 }}
        disabled={loading}
      >
        Add New Offer
      </Button>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Discount Type</TableCell>
              <TableCell>Discount Value</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedOffers.map((offer) => (
              <TableRow key={offer._id}>
                <TableCell>{offer.title}</TableCell>
                <TableCell>
                  {offer.discountType === 'percentage'
                    ? 'Percentage'
                    : offer.discountType === 'fixed_amount'
                    ? 'Fixed Amount'
                    : offer.discountType}
                </TableCell>
                <TableCell>
                  {offer.discountValue}
                  {offer.discountType === 'percentage' ? '%' : '₹'}
                </TableCell>
                <TableCell>
                  <Chip
                    label={offer.offerActive ? 'Active' : 'Inactive'}
                    color={offer.offerActive ? 'success' : 'error'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => handleOpenDialog(offer)}
                    disabled={loading}
                  >
                    <EditIcon />
                  </IconButton>
                  <Button
                    variant="outlined"
                    size="small"
                    color={offer.offerActive ? 'error' : 'success'}
                    onClick={() => handleToggleOfferStatus(offer)}
                    sx={{ ml: 1 }}
                    disabled={loading}
                  >
                    {offer.offerActive ? 'Deactivate' : 'Activate'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {paginatedOffers.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  {loading ? 'Loading...' : 'No offers found.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={filteredOffers.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </TableContainer>

      {/* Offer Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{isEditing ? 'Edit Offer' : 'Add New Offer'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Title"
                value={currentOffer.title}
                onChange={(e) =>
                  setCurrentOffer({
                    ...currentOffer,
                    title: e.target.value,
                  })
                }
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                label="Discount Type"
                value={currentOffer.discountType}
                onChange={(e) =>
                  setCurrentOffer({
                    ...currentOffer,
                    discountType: e.target.value,
                  })
                }
                required
              >
                <MenuItem value="percentage">Percentage</MenuItem>
                <MenuItem value="fixed_amount">Fixed Amount</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Discount Value"
                type="number"
                value={currentOffer.discountValue}
                onChange={(e) =>
                  setCurrentOffer({
                    ...currentOffer,
                    discountValue: e.target.value,
                  })
                }
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Minimum Order Amount"
                type="number"
                value={currentOffer.eligibility_criteria.minOrderAmount}
                onChange={(e) =>
                  setCurrentOffer({
                    ...currentOffer,
                    eligibility_criteria: {
                      ...currentOffer.eligibility_criteria,
                      minOrderAmount: e.target.value,
                    },
                  })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Offer Logic"
                multiline
                rows={3}
                value={currentOffer.logic}
                onChange={(e) =>
                  setCurrentOffer({
                    ...currentOffer,
                    logic: e.target.value,
                  })
                }
                required
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(currentOffer.cumulative)}
                    onChange={(e) =>
                      setCurrentOffer({
                        ...currentOffer,
                        cumulative: e.target.checked,
                      })
                    }
                  />
                }
                label="Cumulative Offer"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(currentOffer.offerActive)}
                    onChange={(e) =>
                      setCurrentOffer({
                        ...currentOffer,
                        offerActive: e.target.checked,
                      })
                    }
                  />
                }
                label="Offer Active"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveOffer}
            color="primary"
            variant="contained"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Offer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for messages */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default OffersManagement;
