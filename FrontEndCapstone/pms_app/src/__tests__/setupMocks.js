// setupMocks.js
// This file contains common mocks used across test files

// Mock Material UI components
jest.mock('@mui/material', () => {
  const actual = jest.requireActual('@mui/material');
  return {
    ...actual,
    Dialog: ({ children, open }) => open ? <div data-testid="dialog">{children}</div> : null,
    DialogTitle: ({ children }) => <div data-testid="dialog-title">{children}</div>,
    DialogContent: ({ children }) => <div data-testid="dialog-content">{children}</div>,
    DialogActions: ({ children }) => <div data-testid="dialog-actions">{children}</div>,
    TextField: ({ label, ...props }) => <div data-testid="text-field" {...props}>{label}</div>,
    TableContainer: ({ children }) => <div data-testid="table-container">{children}</div>,
    Table: ({ children }) => <div data-testid="table">{children}</div>,
    TableHead: ({ children }) => <div data-testid="table-head">{children}</div>,
    TableBody: ({ children }) => <div data-testid="table-body">{children}</div>,
    TableRow: ({ children }) => <div data-testid="table-row">{children}</div>,
    TableCell: ({ children }) => <div data-testid="table-cell">{children}</div>,
    TablePagination: () => <div data-testid="table-pagination">Pagination</div>,
    Paper: ({ children }) => <div data-testid="paper">{children}</div>,
    IconButton: ({ children, onClick }) => <button data-testid="icon-button" onClick={onClick}>{children}</button>,
    Button: ({ children, onClick }) => <button data-testid="button" onClick={onClick}>{children}</button>,
    Box: ({ children }) => <div data-testid="box">{children}</div>,
    Typography: ({ children }) => <div data-testid="typography">{children}</div>,
    MenuItem: ({ children, value }) => <option data-testid="menu-item" value={value}>{children}</option>,
    Select: ({ children, onChange }) => <select data-testid="select" onChange={onChange}>{children}</select>,
    AppBar: ({ children }) => <div data-testid="app-bar">{children}</div>,
    Drawer: ({ children, open }) => <div data-testid="drawer" data-open={open}>{children}</div>,
    Toolbar: ({ children }) => <div data-testid="toolbar">{children}</div>,
    List: ({ children }) => <ul data-testid="list">{children}</ul>,
    ListItem: ({ children }) => <li data-testid="list-item">{children}</li>,
    ListItemIcon: ({ children }) => <div data-testid="list-item-icon">{children}</div>,
    ListItemText: ({ primary }) => <span data-testid="list-item-text">{primary}</span>,
    FormControl: ({ children }) => <div data-testid="form-control">{children}</div>,
    InputLabel: ({ children }) => <label data-testid="input-label">{children}</label>,
    FormHelperText: ({ children }) => <span data-testid="form-helper-text">{children}</span>,
  };
});

// Mock Material UI icons
jest.mock('@mui/icons-material', () => ({
  Edit: () => <div data-testid="edit-icon">Edit</div>,
  Delete: () => <div data-testid="delete-icon">Delete</div>,
  Add: () => <div data-testid="add-icon">Add</div>,
  Menu: () => <div data-testid="menu-icon">Menu</div>,
  Dashboard: () => <div data-testid="dashboard-icon">Dashboard</div>,
  Person: () => <div data-testid="person-icon">Person</div>,
  Security: () => <div data-testid="security-icon">Security</div>,
  ExitToApp: () => <div data-testid="exit-to-app-icon">Exit</div>,
  ChevronLeft: () => <div data-testid="chevron-left-icon">ChevronLeft</div>,
  MoreVert: () => <div data-testid="more-vert-icon">MoreVert</div>,
}));

// Mock react-router-dom
jest.mock('react-router-dom', () => {
  const originalModule = jest.requireActual('react-router-dom');
  return {
    ...originalModule,
    BrowserRouter: ({ children }) => <div data-testid="browser-router">{children}</div>,
    Routes: ({ children }) => <div data-testid="routes">{children}</div>,
    Route: ({ path, element }) => <div data-testid={`route-${path}`}>{element}</div>,
    Navigate: ({ to }) => <div data-testid={`navigate-${to}`}>Navigate to {to}</div>,
    Link: ({ to, children }) => <a href={to} data-testid={`link-${to}`}>{children}</a>,
    useLocation: () => ({ pathname: '/dashboard' }),
    useNavigate: () => jest.fn(),
  };
});

// Mock axios
jest.mock('axios', () => ({
  get: jest.fn(() => Promise.resolve({ data: [] })),
  post: jest.fn(() => Promise.resolve({ data: {} })),
  put: jest.fn(() => Promise.resolve({ data: {} })),
  delete: jest.fn(() => Promise.resolve({ data: {} })),
}));
