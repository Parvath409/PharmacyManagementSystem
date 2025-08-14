// src/__tests__/testUtils.js
import React from 'react';
import { render } from '@testing-library/react';

// Helper function to render components with any needed providers
export function renderWithProviders(ui, options = {}) {
  return render(ui, {
    ...options
  });
}

// Mock data for tests
export const mockEmployees = [
  {
    id: '1',
    employeeId: 'EMP001',
    firstname: 'John',
    lastname: 'Doe',
    email: 'john.doe@example.com',
    roleName: 'Admin'
  },
  {
    id: '2',
    employeeId: 'EMP002',
    firstname: 'Jane',
    lastname: 'Smith',
    email: 'jane.smith@example.com',
    roleName: 'Pharmacist'
  }
];

export const mockRoles = [
  { id: '1', name: 'Admin', description: 'Administrator with full access' },
  { id: '2', name: 'Pharmacist', description: 'Manages medications and prescriptions' },
  { id: '3', name: 'Cashier', description: 'Handles payments and billing' }
];

// Custom test matcher to simplify test code
expect.extend({
  toBeRendered(received) {
    const pass = received !== null && received !== undefined;
    if (pass) {
      return {
        message: () => `expected ${received} not to be rendered`,
        pass: true
      };
    } else {
      return {
        message: () => `expected ${received} to be rendered`,
        pass: false
      };
    }
  }
});
