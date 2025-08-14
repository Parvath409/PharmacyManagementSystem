import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import UserTable from '../../admin/UserTable/UserTable';

// Mock fetch
global.fetch = jest.fn();

describe('UserTable Component', () => {
  const mockEmployees = [
    { id: '1', firstname: 'John', lastname: 'Doe', email: 'john@example.com', role: 'Admin' },
    { id: '2', firstname: 'Jane', lastname: 'Smith', email: 'jane@example.com', role: 'Pharmacist' }
  ];

  const mockProps = {
    onEdit: jest.fn(),
    onDelete: jest.fn(),
    onAdd: jest.fn()
  };

  beforeEach(() => {
    fetch.mockClear();
    
    // Mock successful fetch response
    fetch.mockImplementation((url) => {
      if (url.includes('/employees')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockEmployees)
        });
      }
      return Promise.reject(new Error('not found'));
    });
  });

  test('renders employee table with data', async () => {
    render(<UserTable {...mockProps} />);
    
    // Should show loading initially
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    
    // Check if employees are displayed
    expect(screen.getByText('John')).toBeInTheDocument();
    expect(screen.getByText('Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
  });

  test('handles edit button click', async () => {
    render(<UserTable {...mockProps} />);
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    
    // Find and click edit button for the first employee
    const editButtons = screen.getAllByText(/edit/i);
    fireEvent.click(editButtons[0]);
    
    // Check if onEdit was called with the correct ID
    expect(mockProps.onEdit).toHaveBeenCalledWith('1');
  });

  test('handles delete button click with confirmation', async () => {
    // Mock window.confirm to return true
    window.confirm = jest.fn(() => true);
    
    // Mock successful delete
    fetch.mockImplementation((url) => {
      if (url.includes('/employee/')) {
        return Promise.resolve({
          ok: true
        });
      } else if (url.includes('/employees')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockEmployees)
        });
      }
      return Promise.reject(new Error('not found'));
    });
    
    render(<UserTable {...mockProps} />);
    
    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    
    // Find and click delete button for the first employee
    const deleteButtons = screen.getAllByText(/delete/i);
    fireEvent.click(deleteButtons[0]);
    
    // Check if window.confirm was called
    expect(window.confirm).toHaveBeenCalled();
    
    // Check if DELETE fetch was called with correct URL
    await waitFor(() => {
      const deleteCall = fetch.mock.calls.find(call => call[0].includes('/employee/1'));
      expect(deleteCall).toBeTruthy();
    });
  });

  test('handles fetch error', async () => {
    // Mock fetch error
    fetch.mockImplementation(() => {
      return Promise.reject(new Error('Network error'));
    });
    
    render(<UserTable {...mockProps} />);
    
    // Wait for error to be displayed
    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
});
