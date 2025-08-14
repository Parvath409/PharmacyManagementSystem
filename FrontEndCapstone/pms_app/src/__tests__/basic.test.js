// Basic Unit Tests
describe('Basic Unit Tests', () => {
  // Simple value tests
  test('basic boolean assertions', () => {
    expect(true).toBe(true);
    expect(false).not.toBe(true);
  });

  test('basic number assertions', () => {
    expect(1 + 2).toBe(3);
    expect(5 - 2).toBe(3);
    expect(3 * 3).toBe(9);
  });

  test('basic string assertions', () => {
    expect('pharmacy').toContain('pharm');
    expect('management').toHaveLength(10);
    expect('system').toMatch(/sys/);
  });

  // Array tests
  test('array assertions', () => {
    const medicines = ['paracetamol', 'ibuprofen', 'aspirin'];
    expect(medicines).toHaveLength(3);
    expect(medicines).toContain('aspirin');
    expect(medicines).toEqual(expect.arrayContaining(['ibuprofen']));
  });

  // Object tests
  test('object assertions', () => {
    const user = {
      id: 1,
      name: 'Admin User',
      role: 'admin'
    };
    
    expect(user).toHaveProperty('name');
    expect(user).toEqual(expect.objectContaining({
      role: 'admin'
    }));
  });

  // Function mocking
  test('function mocking', () => {
    const mockCallback = jest.fn();
    
    // Call the mock function
    mockCallback('arg1', 'arg2');
    
    // Assert it was called and with what arguments
    expect(mockCallback).toHaveBeenCalled();
    expect(mockCallback).toHaveBeenCalledWith('arg1', 'arg2');
    expect(mockCallback).toHaveBeenCalledTimes(1);
  });

  // Async tests
  test('async test with Promise', () => {
    // Create a promise that resolves with 'success'
    const fetchData = () => Promise.resolve('success');
    
    // Return the promise - Jest will wait for it to resolve
    return fetchData().then(data => {
      expect(data).toBe('success');
    });
  });

  test('async test with async/await', async () => {
    // Create a promise that resolves with 'success'
    const fetchData = () => Promise.resolve('success');
    
    // Use async/await to handle the promise
    const data = await fetchData();
    expect(data).toBe('success');
  });
  
  // Testing utility functions (like those you might have in your application)
  test('date formatting', () => {
    // A simple date formatter function
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    
    const testDate = new Date(2025, 6, 29); // July 29, 2025
    expect(formatDate(testDate)).toBe('2025-07-29');
  });
  
  test('price formatting', () => {
    // A simple price formatter function
    const formatPrice = (price) => `$${price.toFixed(2)}`;
    
    expect(formatPrice(10)).toBe('$10.00');
    expect(formatPrice(10.5)).toBe('$10.50');
    expect(formatPrice(10.555)).toBe('$10.56'); // Rounding check
  });
});
