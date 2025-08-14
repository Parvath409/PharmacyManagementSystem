// import React from 'react';
// import { Box, CssBaseline, AppBar, Toolbar, Typography, IconButton, Menu, MenuItem, Drawer, List, ListItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
// import MenuIcon from '@mui/icons-material/Menu';
// import PersonIcon from '@mui/icons-material/Person';
// import FeedbackIcon from '@mui/icons-material/Feedback';
// import LogoutIcon from '@mui/icons-material/Logout';
// import PeopleIcon from '@mui/icons-material/People';
// import { useNavigate, useLocation } from 'react-router-dom';

// const drawerWidth = 240;

// const navItems = [
//   { label: 'Patients', icon: <PeopleIcon />, path: '/patients' },
//   { label: 'Feedbacks', icon: <FeedbackIcon />, path: '/feedbacks' }
// ];

// export default function DashboardLayout({ children }) {
//   const [mobileOpen, setMobileOpen] = React.useState(false);
//   const [anchorEl, setAnchorEl] = React.useState(null);
//   const navigate = useNavigate();
//   const location = useLocation();

//   const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

//   const handleMenu = (event) => setAnchorEl(event.currentTarget);
//   const handleClose = () => setAnchorEl(null);

//   const handleMenuItemClick = (item) => {
//     if (item === 'logout') {
//       // TODO: Implement logout
//       alert('Logged out!');
//     }
//     handleClose();
//   };

//   const drawer = (
//     <Box
//       sx={{
//         height: '100%',
//         background: '#244D61', // Primary blue shade (adjust color as needed)
//         color: '#fff'
//       }}
//     >
//       <Toolbar>
//         <Typography variant="h6" noWrap>
//           IQGateway
//         </Typography>
//       </Toolbar>
//       <Divider sx={{ background: '#39739d' }} />
//       <List>
//         {navItems.map((item) => (
//           <ListItem
//             button
//             key={item.label}
//             sx={{ background: location.pathname === item.path ? '#39739d' : 'inherit' }}
//             onClick={() => {
//               navigate(item.path);
//               setMobileOpen(false);
//             }}
//           >
//             <ListItemIcon sx={{ color: '#fff' }}>{item.icon}</ListItemIcon>
//             <ListItemText primary={item.label} />
//           </ListItem>
//         ))}
//       </List>
//     </Box>
//   );

//   return (
//     <Box sx={{ display: 'flex', height: '100vh' }}>
//       <CssBaseline />
//       <AppBar position="fixed" color="primary" sx={{ zIndex: 1300, background: '#244D61' }}>
//         <Toolbar>
//           <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { sm: 'none' } }}>
//             <MenuIcon />
//           </IconButton>
//           <Typography variant="h6" sx={{ flexGrow: 1 }}>
//             Dashboard
//           </Typography>
//           <IconButton color="inherit" onClick={handleMenu}>
//             <PersonIcon />
//           </IconButton>
//           <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
//             <MenuItem onClick={() => handleMenuItemClick('profile')}>Profile</MenuItem>
//             <MenuItem onClick={() => handleMenuItemClick('logout')}>
//               <LogoutIcon sx={{ mr: 1 }} /> Logout
//             </MenuItem>
//           </Menu>
//         </Toolbar>
//       </AppBar>
//       {/* Sidebar */}
//       <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }} aria-label="sidebar">
//         <Drawer
//           variant="temporary"
//           open={mobileOpen}
//           onClose={handleDrawerToggle}
//           ModalProps={{ keepMounted: true }}
//           sx={{
//             display: { xs: 'block', sm: 'none' },
//             '& .MuiDrawer-paper': { width: drawerWidth }
//           }}
//         >
//           {drawer}
//         </Drawer>
//         <Drawer
//           variant="permanent"
//           open
//           sx={{
//             display: { xs: 'none', sm: 'block' },
//             '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', background: '#244D61', color: '#fff' }
//           }}
//         >
//           {drawer}
//         </Drawer>
//       </Box>
//       {/* Main Content */}
//       <Box component="main" sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` }, bgcolor: '#F2F2F2', minHeight: '100vh', pt: 9 }}>
//         {children}
//       </Box>
//     </Box>
//   );
// }


// import React from 'react';
// import {
//   Box, CssBaseline, AppBar, Toolbar, Typography,
//   IconButton, Menu, MenuItem, Drawer, List, ListItem,
//   ListItemIcon, ListItemText, Divider
// } from '@mui/material';
// import MenuIcon from '@mui/icons-material/Menu';
// import PersonIcon from '@mui/icons-material/Person';
// import FeedbackIcon from '@mui/icons-material/Feedback';
// import LogoutIcon from '@mui/icons-material/Logout';
// import PeopleIcon from '@mui/icons-material/People';
// import { useNavigate, useLocation } from 'react-router-dom';

// const drawerWidth = 240;

// // COLORS from your screenshot
// const COLORS = {
//   SIDEBAR_BG: '#2567F6',           // Sidebar/Appbar blue
//   SIDEBAR_ACTIVE: '#1857BB',       // Active item blue
//   PAGE_BG: '#F8FAFF',              // Background for main
//   DIVIDER: '#1857BB',              // Divider, same as active
//   TEXT: '#fff'
// };

// const navItems = [
//   { label: 'Patients', icon: <PeopleIcon />, path: '/patients' },
//   { label: 'Feedbacks', icon: <FeedbackIcon />, path: '/feedbacks' }
// ];

// export default function DashboardLayout({ children }) {
//   const [mobileOpen, setMobileOpen] = React.useState(false);
//   const [anchorEl, setAnchorEl] = React.useState(null);
//   const navigate = useNavigate();
//   const location = useLocation();

//   const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
//   const handleMenu = (event) => setAnchorEl(event.currentTarget);
//   const handleClose = () => setAnchorEl(null);

//   const handleMenuItemClick = (item) => {
//     if (item === 'logout') {
//       alert('Logged out!');
//       // Implement logout logic...
//     }
//     handleClose();
//   };

//   const drawer = (
//     <Box
//       sx={{
//         height: '100%',
//         background: COLORS.SIDEBAR_BG,
//         color: COLORS.TEXT
//       }}
//     >
//       <Toolbar>
//         <Typography variant="h6" noWrap>
//           HealthSure
//         </Typography>
//       </Toolbar>
//       <Divider sx={{ background: COLORS.DIVIDER }} />
//       <List>
//         {navItems.map((item) => (
//           <ListItem
//             button
//             key={item.label}
//             sx={{
//               background: location.pathname === item.path ? COLORS.SIDEBAR_ACTIVE : 'inherit',
//               borderRadius: 1, // for pill effect if you like
//               mx: 1, my: 0.5
//             }}
//             onClick={() => {
//               navigate(item.path);
//               setMobileOpen(false);
//             }}
//           >
//             <ListItemIcon sx={{ color: COLORS.TEXT }}>{item.icon}</ListItemIcon>
//             <ListItemText primary={item.label} />
//           </ListItem>
//         ))}
//       </List>
//     </Box>
//   );

//   return (
//     <Box sx={{ display: 'flex', height: '100vh' }}>
//       <CssBaseline />
//       <AppBar
//         position="fixed"
//         color="primary"
//         sx={{
//           zIndex: 1300,
//           background: COLORS.SIDEBAR_BG
//         }}
//       >
//         <Toolbar>
//           <IconButton color="inherit" edge="start"
//             onClick={handleDrawerToggle}
//             sx={{ mr: 2, display: { sm: 'none' } }}
//           >
//             <MenuIcon />
//           </IconButton>
//           <Typography variant="h6" sx={{ flexGrow: 1 }}>
//             Dashboard
//           </Typography>
//           <IconButton color="inherit" onClick={handleMenu}>
//             <PersonIcon />
//           </IconButton>
//           <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
//             <MenuItem onClick={() => handleMenuItemClick('profile')}>Profile</MenuItem>
//             <MenuItem onClick={() => handleMenuItemClick('logout')}>
//               <LogoutIcon sx={{ mr: 1 }} /> Logout
//             </MenuItem>
//           </Menu>
//         </Toolbar>
//       </AppBar>
//       {/* Sidebar */}
//       <Box component="nav"
//         sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
//         aria-label="sidebar"
//       >
//         <Drawer
//           variant="temporary"
//           open={mobileOpen}
//           onClose={handleDrawerToggle}
//           ModalProps={{ keepMounted: true }}
//           sx={{
//             display: { xs: 'block', sm: 'none' },
//             '& .MuiDrawer-paper': { width: drawerWidth }
//           }}
//         >
//           {drawer}
//         </Drawer>
//         <Drawer
//           variant="permanent"
//           open
//           sx={{
//             display: { xs: 'none', sm: 'block' },
//             '& .MuiDrawer-paper': {
//               width: drawerWidth,
//               boxSizing: 'border-box',
//               background: COLORS.SIDEBAR_BG,
//               color: COLORS.TEXT
//             }
//           }}
//         >
//           {drawer}
//         </Drawer>
//       </Box>
//       {/* Main Content */}
//       <Box
//         component="main"
//         sx={{
//           flexGrow: 1,
//           p: 3,
//           width: { sm: `calc(100% - ${drawerWidth}px)` },
//           bgcolor: COLORS.PAGE_BG,
//           minHeight: '100vh',
//           pt: 9
//         }}
//       >
//         {children}
//       </Box>
//     </Box>
//   );
// }


import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, IconButton, Menu, MenuItem, Drawer, Box,
  CssBaseline, List, ListItem, ListItemIcon, ListItemText, Divider, Button, Paper
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/Person';
import FeedbackIcon from '@mui/icons-material/Feedback';
import LogoutIcon from '@mui/icons-material/Logout';
import PeopleIcon from '@mui/icons-material/People';

// COLORS from your HealthSure screen
const COLORS = {
  SIDEBAR_BG: '#2567F6',
  SIDEBAR_ACTIVE: '#1857BB',
  PAGE_BG: '#F8FAFF',
  DIVIDER: '#1857BB',
  TEXT: '#fff'
};

const drawerWidth = 240;

const navItems = [
  { label: 'Patients', icon: <PeopleIcon />, path: '/patients' },
  { label: 'Feedbacks', icon: <FeedbackIcon />, path: '/feedbacks' }
];

// Dummy Table placeholders for Patients/Feedbacks, replace with your real components
function PatientsTable() {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6">Patients Table</Typography>
      {/* ...Your patients table goes here... */}
    </Paper>
  );
}
function FeedbackTable() {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6">Feedbacks Table</Typography>
      {/* ...Your feedback table goes here... */}
    </Paper>
  );
}

// DashboardLayout component (sidebar + appbar + content slot)
export default function DashboardLayout({ children }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleMenu = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleMenuItemClick = (item) => {
    if (item === 'logout') {
      // Implement actual logout
      alert('Logged out!');
    }
    handleClose();
  };

  const drawer = (
    <Box sx={{
      height: '100%',
      background: COLORS.SIDEBAR_BG,
      color: COLORS.TEXT
    }}>
      <Toolbar>
        <Typography variant="h6" noWrap>
          HealthSure
        </Typography>
      </Toolbar>
      <Divider sx={{ background: COLORS.DIVIDER }} />
      <List>
        {navItems.map(item => (
          <ListItem
            button
            key={item.label}
            sx={{
              background: location.pathname === item.path ? COLORS.SIDEBAR_ACTIVE : 'inherit',
              borderRadius: 1, mx: 1, my: 0.5
            }}
            onClick={() => {
              navigate(item.path);
              setMobileOpen(false);
            }}
          >
            <ListItemIcon sx={{ color: COLORS.TEXT }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        color="primary"
        sx={{ zIndex: 1300, background: COLORS.SIDEBAR_BG }}
      >
        <Toolbar>
          <IconButton color="inherit" edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Health Sure Pharmacy
          </Typography>
          <IconButton color="inherit" onClick={handleMenu}>
            <PersonIcon />
          </IconButton>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
            <MenuItem onClick={() => handleMenuItemClick('profile')}>Profile</MenuItem>
            <MenuItem onClick={() => handleMenuItemClick('logout')}>
              {/* <LogoutIcon sx={{ mr: 1 }} /> Logout */}
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      {/* Sidebar */}
      <Box component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
        aria-label="sidebar"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { width: drawerWidth }
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              background: COLORS.SIDEBAR_BG,
              color: COLORS.TEXT
            }
          }}
        >
          {drawer}
        </Drawer>
      </Box>
      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          bgcolor: COLORS.PAGE_BG,
          minHeight: '100vh',
          pt: 9
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

// Main App with routing
// export default function App() {
//   return (
//     <Router>
//       <DashboardLayout>
//         <Routes>
//           <Route path="/patients" element={<PatientsTable />} />
//           <Route path="/feedbacks" element={<FeedbackTable />} />
//           <Route path="/" element={<Navigate to="/patients" replace />} />
//         </Routes>
//       </DashboardLayout>
//     </Router>
//   );
// }
