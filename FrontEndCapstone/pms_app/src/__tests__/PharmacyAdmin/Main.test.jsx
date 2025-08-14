import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PharmacyAdminDashboard from '../../PharmacyAdmin/Main';

// Mock all sub-components
jest.mock('../../PharmacyAdmin/offers', () => () => <div data-testid="offers-component">Offers Management</div>);
jest.mock('../../PharmacyAdmin/RetailerOrderManagement', () => () => <div data-testid="retailer-order-component">Retailer Order Management</div>);
jest.mock('../../PharmacyAdmin/InventoryManagement', () => () => <div data-testid="inventory-component">Inventory Management</div>);
jest.mock('../../PharmacyAdmin/StatisticalDashboard', () => () => <div data-testid="dashboard-component">Statistical Dashboard</div>);
jest.mock('../../PharmacyAdmin/ReportGeneration', () => () => <div data-testid="reports-component">Report Generation</div>);

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  BrowserRouter: ({ children }) => <div>{children}</div>,
  Routes: ({ children }) => <div>{children}</div>,
  Route: ({ path, element }) => <div data-testid={`route-${path}`}>{element}</div>,
  Navigate: ({ to }) => <div data-testid={`navigate-${to}`}>Navigate to {to}</div>,
  Link: ({ to, children }) => <a href={to}>{children}</a>,
  useLocation: () => ({ pathname: '/dashboard' })
}));

describe('PharmacyAdminDashboard Component', () => {
  test('renders dashboard with sidebar and navigation', () => {
    render(<PharmacyAdminDashboard />);
    
    // Check if the main dashboard elements are rendered
    expect(screen.getByText(/Pharmacy Admin/i)).toBeInTheDocument();
    
    // Check if navigation items are rendered
    expect(screen.getByTestId('route-/dashboard')).toBeInTheDocument();
    expect(screen.getByTestId('route-/orders')).toBeInTheDocument();
    expect(screen.getByTestId('route-/inventory')).toBeInTheDocument();
    expect(screen.getByTestId('route-/offers')).toBeInTheDocument();
    expect(screen.getByTestId('route-/reports')).toBeInTheDocument();
  });

  test('toggles drawer when menu button is clicked', () => {
    render(<PharmacyAdminDashboard />);
    
    // Find menu button
    const menuButton = screen.getByLabelText(/menu/i);
    
    // Click to open drawer
    fireEvent.click(menuButton);
    
    // Check if drawer is open (look for chevron left icon which appears when drawer is open)
    expect(screen.getByLabelText(/close drawer/i)).toBeInTheDocument();
    
    // Click to close drawer
    fireEvent.click(screen.getByLabelText(/close drawer/i));
    
    // Check if drawer is closed (menu icon should be visible again)
    expect(screen.getByLabelText(/menu/i)).toBeInTheDocument();
  });

  test('renders dashboard component by default', () => {
    render(<PharmacyAdminDashboard />);
    
    // The dashboard component should be rendered by default route
    expect(screen.getByTestId('dashboard-component')).toBeInTheDocument();
  });
});
