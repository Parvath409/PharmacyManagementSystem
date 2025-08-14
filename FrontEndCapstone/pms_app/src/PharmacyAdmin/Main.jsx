import React, { useState } from 'react';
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
  Avatar
} from '@mui/material';
import { 
  Menu as MenuIcon, 
  ChevronLeft as ChevronLeftIcon,
  Dashboard as DashboardIcon,
  ShoppingCart as PlaceOrderIcon,
  Inventory as InventoryIcon,
  LocalOffer as OffersIcon,
  Assessment as ReportsIcon,
  Feedback as FeedbackIcon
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
import OffersManagement from './offers';
import RetailerOrderManagement from './RetailerOrderManagement';
import InventoryManagement from './InventoryManagement';
import PharmacyDashboard from './StatisticalDashboard';
import Reports from './ReportGeneration';
import FeedbackManagement from './FeedbackPage';
import RetailerManagement from './RetailerManagement';
import AccountMenu from '../Components/AccountMenu';
import StoreIcon from '@mui/icons-material/Store'
import { useEffect } from 'react';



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

// Main Pharmacy Admin Dashboard Component
function PharmacyAdminDashboard({ onLogout, user }) {
  // const [currentUser, setCurrentUser] = useState(null);
  debugger;  // Debugger will pause here when this component renders
  console.log('PharmacyAdminDashboard user:', user);
  const [anchorEl, setAnchorEl] = useState(null);
  const accountMenuOpen = Boolean(anchorEl);
  const [open, setOpen] = useState(true);


  // useEffect(() => {
  //   async function loadUser() {
  //     const user = await fetchCurrentUser();
  //     setCurrentUser(user);
  //   }
  //   loadUser();
  // }, []);
  
  const handleDrawerToggle = () => {
    setOpen(!open);
  };

  const handleAccountMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleAccountMenuClose = () => setAnchorEl(null);
 
  const handleSignOut = () => {
    // localStorage.removeItem("authToken");
    window.location.href = "/dashboard";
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
          <Typography sx={{ mr: 109 }} variant="h6" noWrap component="div">
            HealthSure Pharmacy Admin
          </Typography>
          <IconButton
            color="inherit"
            onClick={handleAccountMenuOpen}
            size="small"
            sx={{ ml: 30, mr: -20 }}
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
            Pharmacy Admin Panel
          </Typography>

          <SidebarMenuItem 
            icon={<DashboardIcon />} 
            primary="Dashboard" 
            to="/dashboard" 
          />

          <SidebarMenuItem 
            icon={<PlaceOrderIcon />} 
            primary="Place Orders" 
            to="/place-orders" 
          />

          <SidebarMenuItem 
            icon={<InventoryIcon />} 
            primary="Manage Inventory" 
            to="/manage-inventory" 
          />

          <SidebarMenuItem 
            icon={<OffersIcon />} 
            primary="Offers & Schemes" 
            to="/offers-schemes" 
          />

          <SidebarMenuItem 
            icon={<FeedbackIcon />} 
            primary="Feedbacks" 
            to="/Feedbacks" 
          />

          <SidebarMenuItem 
            icon={<ReportsIcon />} 
            primary="Reports" 
            to="/reports" 
          />
          <SidebarMenuItem
            icon={<StoreIcon />}
            primary="Retailer Management"
            to="/retailer-management"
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
          <Route path="/dashboard" element={<PharmacyDashboard />} />
          <Route path="/place-orders" element={<RetailerOrderManagement />} />
          <Route path="/manage-inventory" element={<InventoryManagement />} />
          <Route path="/offers-schemes" element={<OffersManagement />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/Feedbacks" element={<FeedbackManagement />} />
           <Route path="/retailer-management" element={<RetailerManagement />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Box>
    </Root>
  );
}

export default function AdminApp({ onLogout, user }) {
 // debugger;
  console.log('AdminApp user prop:', user);
  return <PharmacyAdminDashboard onLogout={onLogout} user={user} />;
}