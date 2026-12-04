import { createSlice } from '@reduxjs/toolkit';
import { getProductById } from '../services/productService';

export const MAX_QUANTITY = 99;

const initialState = { items: [] };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Payload is the productId only. Unknown/malformed ids are ignored; quantity increments by exactly 1.
    addItem(state, action) {
      const productId = action.payload;
      if (typeof productId !== 'string' || !getProductById(productId)) return;
      const existing = state.items.find((i) => i.productId === productId);
      if (existing) {
        if (existing.quantity < MAX_QUANTITY) existing.quantity += 1;
      } else {
        state.items.push({ productId, quantity: 1 });
      }
    },
  },
});

export const { addItem } = cartSlice.actions;
export default cartSlice.reducer;
