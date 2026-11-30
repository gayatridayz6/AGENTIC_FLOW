import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';

// In-memory only: no persistence middleware, no auth slice (A5, AC3).
export function createStore() {
  return configureStore({ reducer: { cart: cartReducer } });
}

export const store = createStore();
export default store;
