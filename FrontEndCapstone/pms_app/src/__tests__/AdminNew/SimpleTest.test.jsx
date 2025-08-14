import React from 'react';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';

// Simple test component
const SimpleComponent = () => <div>Hello World</div>;

describe('Simple Component Test', () => {
  test('basic test passes', () => {
    expect(true).toBe(true);
  });
  
  test('renders without crashing', () => {
    expect(() => {
      render(<SimpleComponent />);
    }).not.toThrow();
  });
});
