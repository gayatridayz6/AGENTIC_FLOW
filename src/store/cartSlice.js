import { createSlice } from '@reduxjs/toolkit';
import products from '../data/products';

const initialState = { items: [] };

// Accepts a product id (or an object carrying an id); only the id is used.
// Title and price are always read from the static catalog, never from the payload.
function extractId(payload) {
  if (typeof payload === 'string') return payload;
  if (payload && typeof payload === 'object' && typeof payload.id === 'string') return payload.id;
  return null;
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action) {
      const id = extractId(action.payload);
      if (id === null) return;
      const product = products.find((p) => p.id === id);
      if (!product) return; // ignore unknown ids
      const line = state.items.find((item) => item.id === id);
      if (line) {
        line.quantity += 1; // A3: duplicate add increments quantity
      } else {
        state.items.push({ id, quantity: 1 });
      }
    },
  },
});

export const { addItem } = cartSlice.actions;
export default cartSlice.reducer;
