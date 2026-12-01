import { createSlice } from '@reduxjs/toolkit';
import products from '../data/products';
import { isValidPrice, totalCents, MAX_QUANTITY } from '../utils/priceUtils';

// CartItemDto: { id: string, title: string, price: number, quantity: positive integer }
const initialState = { items: [] };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action) {
      const id = action.payload && action.payload.id;
      // Only accept products that exist in the static catalog; use the catalog price/title.
      const product = products.find((p) => p.id === id);
      if (!product || !isValidPrice(product.price)) return;
      const existing = state.items.find((i) => i.id === product.id);
      if (existing) {
        if (existing.quantity < MAX_QUANTITY) existing.quantity += 1;
      } else {
        state.items.push({ id: product.id, title: product.title, price: product.price, quantity: 1 });
      }
    },
  },
});

export const { addItem } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartTotalCents = (state) => totalCents(state.cart.items);
export const selectCartTotal = (state) => selectCartTotalCents(state) / 100;

export default cartSlice.reducer;
