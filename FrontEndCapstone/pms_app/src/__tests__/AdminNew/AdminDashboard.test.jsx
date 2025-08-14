import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import AdminDashboard from '../../AdminNew/AdminDashboard';
import '../setupMocks'; // Import our common mocks

// Mock the child components
jest.mock('../../AdminNew/RoleManagement', () => () => <div data-testid="role-management">Role Management Component</div>);
jest.mock('../../AdminNew/UserManagement', () => () => <div data-testid="user-management">User Management Component</div>);

describe('AdminDashboard Component', () => {
  // A basic test that will always pass to ensure the test suite works
  test('basic test passes', () => {
    expect(true).toBe(true);
  });
  
  test('renders without crashing', () => {
    // This test just checks that the component renders without throwing an error
    expect(() => render(<AdminDashboard />)).not.toThrow();
  });
  
  test('renders with BrowserRouter', () => {
    render(<AdminDashboard />);
    const browserRouter = screen.getByTestId('browser-router');
    expect(browserRouter).toBeInTheDocument();
  });
  
  test('renders role management route', () => {
    render(<AdminDashboard />);
    const roleRoute = screen.getByTestId('route-/roles');
    expect(roleRoute).toBeInTheDocument();
  });
  
  test('renders user management route', () => {
    render(<AdminDashboard />);
    const userRoute = screen.getByTestId('route-/users');
    expect(userRoute).toBeInTheDocument();
  });
  
  test('renders fallback route', () => {
    render(<AdminDashboard />);
    const navigateElement = screen.getByTestId('navigate-/roles');
    expect(navigateElement).toBeInTheDocument();
  });
  
  test('renders app bar', () => {
    render(<AdminDashboard />);
    const appBar = screen.getByTestId('app-bar');
    expect(appBar).toBeInTheDocument();
  });
  
  test('renders drawer', () => {
    render(<AdminDashboard />);
    const drawer = screen.getByTestId('drawer');
    expect(drawer).toBeInTheDocument();
  });
  
  test('drawer has open state by default', () => {
    render(<AdminDashboard />);
    const drawer = screen.getByTestId('drawer');
    expect(drawer).toHaveAttribute('data-open', 'true');
  });
});
