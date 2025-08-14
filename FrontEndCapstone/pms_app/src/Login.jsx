// import React, { useState } from 'react';
import React, { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link
} from 'react-router-dom';
import {
  TextField,
  Button,
  Container,
  Typography,
  Box,
  Alert,
  Tabs,
  Tab,
  Paper,
  Divider
} from '@mui/material';

// Import dashboards
import InchargeApp from './PharmacyIncharge/Main';
import PatientDashboard from './Patient/PatientDashBoard';
import SystemAdmin from './AdminNew/AdminDashboard';
import AdminApp from './PharmacyAdmin/Main';

// Import Registration Form
import PatientRegistrationForm from './Patient/Registrationform';
import ForgetPassword from './Patient/ForgetPassword';

// Role to Route Mapping
const ROLE_ROUTES = {
  'Pharmacy Admin': '/pharmacy-admin',
  'System Admin': '/system-admin',
  'Pharmacy Incharge': '/pharmacy-incharge',
  'Customer': '/patient-dashboard'
};

// Helper function to get dashboard route
function getDashboardRoute(roleName) {
  console.log('Received Role Name:', roleName);
  
  // Normalize role name
  const normalizedRole = roleName.toLowerCase().trim();
  
  // Find matching route (case-insensitive)
  const matchedRoute = Object.entries(ROLE_ROUTES).find(
    ([role]) => role.toLowerCase() === normalizedRole
  );
  
  return matchedRoute ? matchedRoute[1] : '/';
}

// Login Form Component
function LoginForm({ onLogin }) {
  const [loginType, setLoginType] = useState('patient');
  const [loginData, setLoginData] = useState({
    employeeId: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState(null);

  // Handle Tab Change
  const handleTabChange = (event, newValue) => {
    setLoginType(newValue);
    // Reset form when switching tabs
    setLoginData({
      employeeId: '',
      email: '',
      password: '',
    });
    setError(null);
  };

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setLoginData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!loginData.password) {
      setError('Password is required');
      return;
    }

    // Validate based on login type
    if (loginType === 'employee' && !loginData.employeeId) {
      setError('Employee ID is required');
      return;
    }

    if (loginType === 'patient' && !loginData.email) {
      setError('Email is required');
      return;
    }

    try {
      const payload = {
        password: loginData.password
      };

      // Determine payload based on login type
      if (loginType === 'employee') {
        payload.employeeId = loginData.employeeId.trim();
      } else {
        payload.email = loginData.email.trim();
      }

      const res = await fetch('http://localhost:9090/SpringBootLoginApplication/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errMsg = await res.text();
        setError(errMsg || 'Login failed');
        return;
      }

      const data = await res.json();
      
      console.group('Login Information');
      console.log('Full User Info:', data);
      console.log('Role Name:', data.roleName);
      console.log('User ID:', data.id);
      console.table(data);
      console.groupEnd();
      
      onLogin(data);
    } catch (err) {
      setError('Login failed: ' + err.message);
    }
  };

  return (
    <Box
      sx={{
        backgroundImage: `url(https://cdn.pixabay.com/photo/2021/10/11/17/37/doctor-6701410_1280.jpg)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        // A subtle overlay to improve readability
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.4)', // Darker overlay for better text contrast
          zIndex: 1,
        }
      }}
    >
      <Container 
        component="main" 
        maxWidth="sm" 
        sx={{ zIndex: 2, position: 'relative' }}
      >
        <Paper 
          elevation={4} 
          sx={{ 
            marginTop: 8, 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center',
            p: 4,
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
          }}
        >
          <Typography 
            component="h1" 
            variant="h4" 
            align="center" 
            sx={{
              fontWeight: 600,
              color: 'primary.dark',
              mb: 2
            }}
          >
            HealthSure Pharmacy
          </Typography>
          
          <Tabs 
            value={loginType} 
            onChange={handleTabChange} 
            aria-label="login type tabs"
            sx={{
              mb: 3,
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '0.95rem'
              },
              '& .Mui-selected': {
                color: 'primary.main',
                fontWeight: 600
              }
            }}
          >
            <Tab value="employee" label="Employee Login" />
            <Tab value="patient" label="Patient Login" />
          </Tabs>

          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
            {loginType === 'employee' ? (
              <TextField
                margin="normal"
                required
                fullWidth
                label="Employee ID"
                name="employeeId"
                autoFocus
                value={loginData.employeeId}
                onChange={handleChange}
              />
            ) : (
              <TextField
                margin="normal"
                required
                fullWidth
                label="Email"
                name="email"
                type="email"
                autoFocus
                value={loginData.email}
                onChange={handleChange}
              />
            )}
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              value={loginData.password}
              onChange={handleChange}
            />
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
            >
              Sign In
            </Button>
            
            {error && (
              <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
                {error}
              </Alert>
            )}

            {loginType === 'patient' && (
              <>
                <Divider sx={{ my: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    New User?
                  </Typography>
                </Divider>
                <Button
                  fullWidth
                  variant="outlined"
                  color="primary"
                  component={Link}
                  to="/register"
                >
                  Register as Patient
                </Button>

                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    <Link to="/forget-password" style={{ textDecoration: 'none', color: 'inherit' }}>
                      Forgot Password?
                    </Link>
                  </Typography>
                </Box>
              </>
            )}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

// Dashboard Router Component
function DashboardRouter({ user, onLogout }) {
  console.log('User Object for Routing:', user);
  console.log('User Role:', user.roleName);

  const renderDashboard = () => {
    const roleName = user.roleName;
    switch (roleName) {
      case 'Pharmacy Admin':
        return <AdminApp onLogout={onLogout} user={user} />;
      case 'System Admin':
        return <SystemAdmin onLogout={onLogout} user={user} />;
      case 'Pharmacy Incharge':
        return <InchargeApp onLogout={onLogout} user={user} />;
      case 'Customer':
        return <PatientDashboard onLogout={onLogout} user={user} />;
      default:
        return (
          <div>
            <h2>Unknown Role</h2>
            <p>Role: {roleName}</p>
            <pre>{JSON.stringify(user, null, 2)}</pre>
          </div>
        );
    }
  };

  return (
    <Routes>
      <Route path="/*" element={renderDashboard()} />
      <Route 
        path="/" 
        element={<Navigate to={getDashboardRoute(user.roleName)} replace />} 
      />
      <Route path="*" element={<div>404 - Page Not Found</div>} />
    </Routes>
  );
}

// Main Login Component
export default function Login() {
  const [user, setUser] = useState(null);

  const onLogin = (userInfo) => {
    // Validate user info before setting
    console.log('Login User Info:', userInfo);
    if (!userInfo || !userInfo.roleName) {
      console.error('Invalid user information');
      return;
    }
    setUser(userInfo);
  };

  const onLogout = () => {
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        {/* Registration Route */}
        <Route 
          path="/register" 
          element={<PatientRegistrationForm />} 
        />

        {/* Login/Dashboard Routes */}
        {!user ? (
          <>
            <Route 
              path="/forget-password" 
              element={<ForgetPassword onClose={() => window.location.href = '/'} />} 
            />
            <Route 
              path="*" 
              element={<LoginForm onLogin={onLogin} />} 
            />
          </>
        ) : (
          <Route 
            path="/*" 
            element={<DashboardRouter user={user} onLogout={onLogout} />} 
          />
        )}
      </Routes>
    </Router>
  );
}


















