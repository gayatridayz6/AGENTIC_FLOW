import '@testing-library/jest-dom';

// Keep every test independent: clean persistence, route and spies.
beforeEach(() => {
  window.localStorage.clear();
  window.history.pushState({}, '', '/');
});

afterEach(() => {
  jest.restoreAllMocks();
});
