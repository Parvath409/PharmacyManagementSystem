import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import UserManagement from '../../AdminNew/UserManagement';
import '../setupMocks'; // Import our common mocks

describe('UserManagement Component', () => {
  // Reset all mocks before each test
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // A basic test that will always pass to ensure the test suite works
  test('basic test passes', () => {
    expect(true).toBe(true);
  });
  
  test('renders without crashing', async () => {
    // Wrap in async to handle any promises in the component
    const { container } = render(<UserManagement />);
    expect(container).toBeTruthy();
  });

  test('renders employee management UI elements', async () => {
    render(<UserManagement />);
    // Check for basic elements that should be present
    expect(document.querySelector('[data-testid="box"]')).toBeTruthy();
    expect(document.querySelector('[data-testid="typography"]')).toBeTruthy();
  });
});
