import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import InventoryManagement from '../../PharmacyAdmin/InventoryManagement';

// Mock axios
jest.mock('axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn()
}));

// Import axios to use the mock
import axios from 'axios';

describe('InventoryManagement Component', () => {
  const mockMedicines = [
    { 
      id: '1', 
      name: 'Paracetamol', 
      description: 'Pain reliever', 
      price: 5.99, 
      quantity: 100,
      expiryDate: '2026-07-29',
      category: 'Pain Relief'
    },
    { 
      id: '2', 
      name: 'Amoxicillin', 
      description: 'Antibiotic', 
      price: 12.50, 
      quantity: 50,
      expiryDate: '2026-12-31',
      category: 'Antibiotics'
    }
  ];

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Mock axios get response
    axios.get.mockResolvedValue({ data: mockMedicines });
  });

  test('renders inventory management component with medicine data', async () => {
    render(<InventoryManagement />);
    
    // Check if title is rendered
    expect(screen.getByText(/Inventory Management/i)).toBeInTheDocument();
    
    // Wait for medicine data to load
    await waitFor(() => {
      expect(axios.get).toHaveBeenCalled();
    });
    
    // Check if medicine data is displayed
    expect(screen.getByText('Paracetamol')).toBeInTheDocument();
    expect(screen.getByText('Amoxicillin')).toBeInTheDocument();
    expect(screen.getByText('$5.99')).toBeInTheDocument();
  });

  test('opens add medicine form when add button is clicked', async () => {
    render(<InventoryManagement />);
    
    // Find and click add button
    const addButton = screen.getByText(/Add Medicine/i);
    fireEvent.click(addButton);
    
    // Check if form is displayed
    expect(screen.getByText(/Add New Medicine/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Medicine Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Price/i)).toBeInTheDocument();
  });

  test('adds new medicine when form is submitted', async () => {
    // Mock successful post request
    axios.post.mockResolvedValue({ 
      data: { 
        id: '3',
        name: 'Ibuprofen',
        description: 'Anti-inflammatory',
        price: 7.99,
        quantity: 75,
        expiryDate: '2026-10-15',
        category: 'Pain Relief'
      } 
    });
    
    render(<InventoryManagement />);
    
    // Open add form
    const addButton = screen.getByText(/Add Medicine/i);
    fireEvent.click(addButton);
    
    // Fill form
    const nameInput = screen.getByLabelText(/Medicine Name/i);
    const descriptionInput = screen.getByLabelText(/Description/i);
    const priceInput = screen.getByLabelText(/Price/i);
    const quantityInput = screen.getByLabelText(/Quantity/i);
    const categoryInput = screen.getByLabelText(/Category/i);
    
    fireEvent.change(nameInput, { target: { value: 'Ibuprofen' } });
    fireEvent.change(descriptionInput, { target: { value: 'Anti-inflammatory' } });
    fireEvent.change(priceInput, { target: { value: '7.99' } });
    fireEvent.change(quantityInput, { target: { value: '75' } });
    fireEvent.change(categoryInput, { target: { value: 'Pain Relief' } });
    
    // Submit form
    const submitButton = screen.getByText(/Submit/i);
    fireEvent.click(submitButton);
    
    // Check if axios.post was called with correct data
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          name: 'Ibuprofen',
          description: 'Anti-inflammatory',
          price: 7.99,
          quantity: 75,
          category: 'Pain Relief'
        })
      );
    });
    
    // Check if table is refreshed after adding
    expect(axios.get).toHaveBeenCalledTimes(2); // Initial load + refresh after add
  });

  test('filters medicines by category', async () => {
    render(<InventoryManagement />);
    
    // Wait for medicine data to load
    await waitFor(() => {
      expect(axios.get).toHaveBeenCalled();
    });
    
    // Find and use category filter
    const categoryFilter = screen.getByLabelText(/Filter by Category/i);
    fireEvent.change(categoryFilter, { target: { value: 'Pain Relief' } });
    
    // Check if only Pain Relief medicines are displayed
    expect(screen.getByText('Paracetamol')).toBeInTheDocument();
    expect(screen.queryByText('Amoxicillin')).not.toBeInTheDocument();
  });
});
