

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
  AdminPanelSettings as AdminPanelSettingsIcon,
  Group as GroupIcon,
  Person as PersonIcon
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
import RoleManagements from './RoleManagement';
import UserManagement from './UserManagement';
import AccountMenu from '../Components/AccountMenu';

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

// Main Dashboard Component
function Dashboard({ onLogout, user }) {
  const [open, setOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const accountMenuOpen = Boolean(anchorEl);
  

  const handleAccountMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleAccountMenuClose = () => setAnchorEl(null);
 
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
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            HealthSure Pharmacy
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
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
          </Box>
 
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
            Admin Panel
          </Typography>

          <SidebarMenuItem 
            icon={<AdminPanelSettingsIcon />} 
            primary="Role Management" 
            to="/roles" 
          />

          <SidebarMenuItem 
            icon={<PersonIcon />} 
            primary="User Management" 
            to="/users" 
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
          <Route path="/roles" element={<RoleManagements />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="*" element={<Navigate to="/roles" replace />} />
        </Routes>
      </Box>
    </Root>
  );
}

export default function SystemAdminApp({ onLogout, user }) {
  return <Dashboard onLogout={onLogout} user={user} />;
}