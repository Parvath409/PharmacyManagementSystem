import React, { useState } from 'react';
import {
  TextField,
  Button,
  Container,
  Typography,
  Grid,
  Paper,
  MenuItem,
  Snackbar,
  Alert,
  IconButton,
  InputAdornment,
  Divider,
  Box,
  FormHelperText
} from '@mui/material';
import { Visibility, VisibilityOff, PersonAdd } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import axios from 'axios';

const PatientRegistrationForm = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    gender: '',
    password: '',
    date_of_birth: null, // Will be selected using the DatePicker
    address: {
      street: '',
      city: '',
      state: '',
      postal_code: ''
    }
  });

  const [errors, setErrors] = useState({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  
  // Handle date picker changes
  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      date_of_birth: date
    }));
    
    if (errors.date_of_birth) {
      setErrors(prev => ({
        ...prev,
        date_of_birth: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validate first name
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }

    // Validate last name
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }

    // Validate email - using the same pattern as backend @Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    // Validate phone number - matching the backend regex pattern exactly
    const phoneRegex = /^\+91\d{10}$/;
    if (!formData.phone_number.trim()) {
      newErrors.phone_number = 'Phone number is required';
    } else if (!phoneRegex.test(formData.phone_number)) {
      newErrors.phone_number = 'Phone number must be in +91 format with 10 digits';
    }

    // Validate gender - matching the backend regex pattern (Male|Female|Other)
    if (!['Male', 'Female', 'Other'].includes(formData.gender)) {
      newErrors.gender = 'Please select a gender';
    }

    // Validate date of birth - mandatory field
    if (!formData.date_of_birth) {
      newErrors.date_of_birth = 'Date of birth is required';
    } else {
      const today = new Date();
      const birthDate = new Date(formData.date_of_birth);
      
      // Check if date is valid
      if (isNaN(birthDate.getTime())) {
        newErrors.date_of_birth = 'Please enter a valid date';
      } else {
        // Check if the date is in the future
        if (birthDate > today) {
          newErrors.date_of_birth = 'Date of birth cannot be in the future';
        }
        
        // Check if age is reasonable
        const age = today.getFullYear() - birthDate.getFullYear();
        if (age < 1) {
          newErrors.date_of_birth = 'Invalid date of birth';
        } else if (age > 120) {
          newErrors.date_of_birth = 'Please enter a valid date of birth';
        }
      }
    }

    // Validate password
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Validate address
    if (!formData.address.street.trim()) {
      newErrors.street = 'Street is required';
    }
    if (!formData.address.city.trim()) {
      newErrors.city = 'City is required';
    }
    if (!formData.address.state.trim()) {
      newErrors.state = 'State is required';
    }

    // Validate postal code - matching the backend regex pattern exactly
    const postalCodeRegex = /^\d{6}$/;
    if (!formData.address.postal_code.trim()) {
      newErrors.postal_code = 'Postal code is required';
    } else if (!postalCodeRegex.test(formData.address.postal_code)) {
      newErrors.postal_code = 'Postal code must be 6 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      try {
        // Format date of birth to ISO string for backend (YYYY-MM-DD format)
        const dataToSend = {
          ...formData,
          date_of_birth: formData.date_of_birth ? 
            // Format the date as YYYY-MM-DD which is most compatible with backend systems
            `${formData.date_of_birth.getFullYear()}-${String(formData.date_of_birth.getMonth() + 1).padStart(2, '0')}-${String(formData.date_of_birth.getDate()).padStart(2, '0')}` : 
            null
        };
        
        const response = await axios.post(
          'http://localhost:9090/Patient-Micro-Service/patients', 
          dataToSend
        );

        setSnackbar({
          open: true,
          message: 'Registration Successful! You can now login.',
          severity: 'success'
        });

        // Reset form after successful submission
        setFormData({
          first_name: '',
          last_name: '',
          email: '',
          phone_number: '',
          gender: '',
          password: '',
          date_of_birth: null, // Reset date picker value
          address: {
            street: '',
            city: '',
            state: '',
            postal_code: ''
          }
        });
        
        // Also reset any errors
        setErrors({});
        
        // After a short delay, navigate to login
        setTimeout(() => {
          navigate('/');
        }, 2000);
      } catch (error) {
        console.error('Registration error:', error);
        
        // Check for specific error types
        const errorMessage = error.response?.data?.message || '';
        
        // Handle duplicate email error
        if (errorMessage.includes('email') && 
            (errorMessage.includes('exists') || errorMessage.includes('already'))) {
          setErrors(prev => ({
            ...prev,
            email: 'This email is already registered. Please use a different email or try logging in.'
          }));
          setSnackbar({
            open: true,
            message: 'This email is already registered in our system.',
            severity: 'error'
          });
        } 
        // Handle date of birth error
        else if (errorMessage.includes('date_of_birth') || errorMessage.includes('birth')) {
          setErrors(prev => ({
            ...prev,
            date_of_birth: 'Invalid date of birth. Please provide a valid date.'
          }));
          setSnackbar({
            open: true,
            message: 'Please check your date of birth and try again.',
            severity: 'error'
          });
        } 
        // Generic error handler
        else {
          setSnackbar({
            open: true,
            message: errorMessage || 'Registration Failed. Please try again.',
            severity: 'error'
          });
        }
      }
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <PersonAdd sx={{ fontSize: 32, mr: 1, color: 'primary.main' }} />
          <Typography variant="h4" align="center" gutterBottom>
            Patient Registration
          </Typography>
        </Box>

        {/* Back to Login button */}
        <Button
          variant="outlined"
          color="primary"
          onClick={() => navigate('/')}
          sx={{ mb: 3 }}
          fullWidth
        >
          Back to Login
        </Button>

        <form onSubmit={handleSubmit}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" color="primary" gutterBottom>
              Personal Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  error={!!errors.first_name}
                  helperText={errors.first_name}
                  placeholder="Enter your first name"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  error={!!errors.last_name}
                  helperText={errors.last_name}
                  placeholder="Enter your last name"
                  required
                />
              </Grid>
              
              {/* Important Note About Date of Birth */}
              <Grid item xs={12}>
                <Box 
                  sx={{ 
                    backgroundColor: 'rgba(25, 118, 210, 0.08)', 
                    p: 1, 
                    borderRadius: 1,
                    border: '1px solid rgba(25, 118, 210, 0.3)',
                    mb: 1 
                  }}
                >
                  <Typography variant="body2" color="primary">
                    <strong>Important:</strong> Date of birth is mandatory for patient registration and healthcare records.
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Date of Birth"
                    value={formData.date_of_birth}
                    onChange={handleDateChange}
                    disableFuture
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.date_of_birth,
                        helperText: errors.date_of_birth || "Required field (MM/DD/YYYY)",
                        required: true,
                        placeholder: "MM/DD/YYYY",
                        sx: { 
                          '& .MuiInputLabel-asterisk': {
                            color: 'red',
                          },
                          '& .MuiOutlinedInput-root': {
                            '&.Mui-focused fieldset': {
                              borderColor: 'primary.main',
                              borderWidth: 2,
                            },
                          },
                        }
                      }
                    }}
                  />
                </LocalizationProvider>
                {errors.date_of_birth && (
                  <FormHelperText error sx={{ mt: 0 }}>{errors.date_of_birth}</FormHelperText>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  error={!!errors.gender}
                  helperText={errors.gender}
                  required
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" color="primary" gutterBottom>
              Contact Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={!!errors.email}
                  helperText={errors.email}
                  placeholder="example@email.com"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleChange}
                  error={!!errors.phone_number}
                  helperText={errors.phone_number || "Format: +91XXXXXXXXXX"}
                  placeholder="+91XXXXXXXXXX"
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  label="Password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  error={!!errors.password}
                  helperText={errors.password || "Minimum 6 characters"}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          aria-label="toggle password visibility"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                  required
                />
              </Grid>
            </Grid>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" color="primary" gutterBottom>
              Address Details
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Street"
                  name="address.street"
                  value={formData.address.street}
                  onChange={handleChange}
                  error={!!errors.street}
                  helperText={errors.street}
                  placeholder="Street address"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="City"
                  name="address.city"
                  value={formData.address.city}
                  onChange={handleChange}
                  error={!!errors.city}
                  helperText={errors.city}
                  placeholder="City"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="State"
                  name="address.state"
                  value={formData.address.state}
                  onChange={handleChange}
                  error={!!errors.state}
                  helperText={errors.state}
                  placeholder="State"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Postal Code"
                  name="address.postal_code"
                  value={formData.address.postal_code}
                  onChange={handleChange}
                  error={!!errors.postal_code}
                  helperText={errors.postal_code || "6 digit postal code"}
                  placeholder="XXXXXX"
                  required
                />
              </Grid>
            </Grid>
          </Box>

          {/* Submit Button */}
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Button 
                type="submit" 
                variant="contained" 
                color="primary" 
                fullWidth
                size="large"
                startIcon={<PersonAdd />}
                sx={{ py: 1.5 }}
              >
                Register
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Snackbar for Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity} 
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default PatientRegistrationForm;
