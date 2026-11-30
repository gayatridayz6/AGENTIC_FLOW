import { createSlice, createSelector } from '@reduxjs/toolkit';
import { isValidProductId } from '../utils/validators';
import { toCents, sumCents } from '../utils/money';

export const MAX_QUANTITY = 99;
export const MAX_CART_ENTRIES = 100;

const initialState = { items: [], count: 0 };

const computeCount = (items) => items.reduce((sum, i) => sum + i.quantity, 0);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addLocalItem(state, action) {
      const productId = action.payload;
      if (!isValidProductId(productId)) return;
      const existing = state.items.find((i) => i.productId === productId);
      if (existing) {
        if (existing.quantity < MAX_QUANTITY) existing.quantity += 1;
      } else if (state.items.length < MAX_CART_ENTRIES) {
        state.items.push({ productId, quantity: 1 });
      }
      state.count = computeCount(state.items);
    },
  },
});

export const { addLocalItem } = cartSlice.actions;
export default cartSlice.reducer;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) => state.cart.count;

export const selectCartLines = createSelector(
  [selectCartItems, (state, products) => products],
  (items, products) => {
    const catalogue = Array.isArray(products) ? products : [];
    return items
      .map((item) => {
        const product = catalogue.find((p) => p.id === item.productId);
        if (!product) return null;
        const unitCents = toCents(product.price);
        return {
          productId: item.productId,
          name: product.name,
          quantity: item.quantity,
          unitCents,
          lineCents: unitCents * item.quantity,
        };
      })
      .filter(Boolean);
  }
);

export const selectCartTotalCents = (state, products) => sumCents(selectCartLines(state, products));
