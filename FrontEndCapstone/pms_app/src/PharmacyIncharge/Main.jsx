import React, { useState, useEffect } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Drawer, 
  List, 
  ListItem, 
  ListItemIcon, 
  ListItemText, 
  IconButton, 
  Box,
  CssBaseline,
  Avatar,
  Badge,
  Popover,
  Paper,
  Divider
} from '@mui/material';
import { 
  Menu as MenuIcon, 
  ChevronLeft as ChevronLeftIcon,
  Dashboard as DashboardIcon,
  LocalShipping as DeliveryIcon,
  Inventory as InventoryIcon,
  Update as StockUpdateIcon,
  Person as PersonIcon,
  Notifications as NotificationsIcon
} from '@mui/icons-material';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Navigate, 
  Link,
  useLocation
} from 'react-router-dom';
import { styled } from '@mui/material/styles';
import DeliveryManagement from './DeliveryManagement';
import PharmacyInchargeInventoryView from './Inventory';  
import AccountMenu from '../Components/AccountMenu';
import UpdateStockScreen from './UpdateStcok';
import PharmacyInchargePatientView from './PatientsView';
import axios from 'axios';

// Placeholder components (you'll replace these with actual components)
function Dashboard() {
  return <Typography variant="h4">Dashboard</Typography>;
}



function StockUpdate() {
  return <Typography variant="h4">Stock Update</Typography>;
}

function PatientsView() {
  return <Typography variant="h4">Patients</Typography>;
}

// Styled components
const Root = styled('div')({
  display: 'flex',
});

const CustomAppBar = styled(AppBar)(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
}));

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
  justifyContent: 'flex-end',
}));

const CustomDrawer = styled(Drawer)({
  width: 240,
  flexShrink: 0,
  '& .MuiDrawer-paper': {
    width: 240,
    boxSizing: 'border-box',
  },
});

// Sidebar Menu Item Component
function SidebarMenuItem({ icon, primary, to }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <ListItem 
      component={Link} 
      to={to}
      sx={{ 
        backgroundColor: isActive ? 'rgba(0, 0, 0, 0.08)' : 'transparent',
        '&:hover': {
          backgroundColor: 'rgba(0, 0, 0, 0.04)'
        }
      }}
    >
      <ListItemIcon>
        {icon}
      </ListItemIcon>
      <ListItemText primary={primary} />
    </ListItem>
  );
}

// Main Pharmacy Incharge Dashboard Component
function PharmacyInchargeDashboard({ onLogout, user }) {
  const [open, setOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState(null);
  const [pendingOrders, setPendingOrders] = useState([]);
  const accountMenuOpen = Boolean(anchorEl);
  const notificationsOpen = Boolean(notificationAnchorEl);

  // Fetch pending orders for notifications
  useEffect(() => {
    const fetchPendingOrders = async () => {
      try {
        const response = await axios.get('http://localhost:9090/PharmacyIncharge-Micro-Service-PMS/orders/all');
        const allOrders = response.data;
        const pending = allOrders.filter(order => order.billing_details?.approval_status === 'Pending');
        setPendingOrders(pending);
      } catch (error) {
        console.error('Error fetching pending orders:', error);
      }
    };

    fetchPendingOrders();
    // Set up a polling interval to check for new pending orders
    const interval = setInterval(fetchPendingOrders, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const handleAccountMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleAccountMenuClose = () => setAnchorEl(null);
  
  const handleNotificationClick = (event) => {
    setNotificationAnchorEl(event.currentTarget);
  };
  
  const handleNotificationClose = () => {
    setNotificationAnchorEl(null);
  };
 
  const handleSignOut = () => {
    // localStorage.removeItem("authToken");
    window.location.href = "/dashboard";
  };
  
  const handleDrawerToggle = () => {
    setOpen(!open);
  };

  return (
    <Root>
      <CssBaseline />
      {/* Custom App Bar */}
      <CustomAppBar position="fixed">
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={handleDrawerToggle}
            edge="start"
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography sx={{ flexGrow: 1 }} variant="h6" noWrap component="div">
            HealthSure Pharmacy Incharge
          </Typography>
          
          {/* Notification Bell */}
          <IconButton 
            color="inherit" 
            onClick={handleNotificationClick}
            sx={{ mr: 2 }}
            aria-label="show pending orders"
            aria-controls={notificationsOpen ? "notification-menu" : undefined}
            aria-haspopup="true"
            aria-expanded={notificationsOpen ? "true" : undefined}
          >
            <Badge badgeContent={pendingOrders.length} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
          
          {/* Notification Popover */}
          <Popover
            id="notification-menu"
            anchorEl={notificationAnchorEl}
            open={notificationsOpen}
            onClose={handleNotificationClose}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
          >
            <Paper sx={{ width: 320, maxHeight: 400, overflow: 'auto' }}>
              <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
                <Typography variant="h6">Pending Orders</Typography>
              </Box>
              <List>
                {pendingOrders.length === 0 ? (
                  <ListItem>
                    <ListItemText primary="No pending orders" />
                  </ListItem>
                ) : (
                  pendingOrders.map((order) => (
                    <React.Fragment key={order.id || order._id}>
                      <ListItem>
                        <ListItemText
                          primary={`Order #${order.id || order._id}`}
                          secondary={
                            <>
                              <Typography component="span" variant="body2">
                                Ordered by: {order.ordered_by}
                              </Typography>
                              <br />
                              <Typography component="span" variant="body2">
                                Date: {new Date(order.order_date).toLocaleDateString()}
                              </Typography>
                              <br />
                              <Typography component="span" variant="body2">
                                Items: {order.order_items ? order.order_items.length : 0}
                              </Typography>
                            </>
                          }
                        />
                      </ListItem>
                      <Divider />
                    </React.Fragment>
                  ))
                )}
              </List>
            </Paper>
          </Popover>
          
          <IconButton
            color="inherit"
            onClick={handleAccountMenuOpen}
            size="small"
            sx={{ ml: 1 }}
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
      </CustomAppBar>

      {/* Custom Drawer/Sidebar */}
      <CustomDrawer 
        variant="persistent" 
        anchor="left" 
        open={open}
      >
        <DrawerHeader>
          <IconButton onClick={handleDrawerToggle}>
            <ChevronLeftIcon />
          </IconButton>
        </DrawerHeader>

        <List>
          <Typography 
            variant="subtitle1" 
            sx={{ 
              pl: 2, 
              pt: 2, 
              fontWeight: 'bold',
              color: 'text.secondary' 
            }}
          >
            Pharmacy Incharge Panel
          </Typography>
          <SidebarMenuItem 
            icon={<DeliveryIcon />} 
            primary="Orders Management" 
            to="/delivery-management" 
          />
          <SidebarMenuItem 
            icon={<StockUpdateIcon />} 
            primary="Stock Update" 
            to="/stock-update" 
          />

          <SidebarMenuItem 
            icon={<InventoryIcon />} 
            primary="Inventory" 
            to="/inventory" 
          />
          <SidebarMenuItem 
            icon={<PersonIcon />} 
            primary="Patients" 
            to="/patients-view" 
          />

        </List>
      </CustomDrawer>

      {/* Main Content Area */}
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          p: 3, 
          marginTop: '64px',
          marginLeft: open ? '240px' : 0,
          transition: 'margin 225ms cubic-bezier(0, 0, 0.2, 1) 0ms'
        }}
      >
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/delivery-management" element={<DeliveryManagement />} />
          <Route path="/stock-update" element={<UpdateStockScreen />} />
          <Route path="/inventory" element={<PharmacyInchargeInventoryView />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
          <Route path="/patients-view" element={<PharmacyInchargePatientView />} />
        </Routes>
      </Box>
    </Root>
  );
}

export default function InchargeApp({ onLogout, user }) {
  return <PharmacyInchargeDashboard onLogout={onLogout} user={user} />;
}