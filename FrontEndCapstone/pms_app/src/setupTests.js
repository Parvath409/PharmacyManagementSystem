import '@testing-library/jest-dom';

// Silence console errors during tests
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

// Restore console after tests
afterAll(() => {
  console.error.mockRestore();
  console.warn.mockRestore();
});
