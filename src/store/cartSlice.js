/**
 * cartSlice (design layer: service)
 *
 * Redux Toolkit slice holding the cart line items (integer-cent prices) and the
 * drawer visibility. Reducers validate every input: quantities are integers
 * clamped to 1..10, unknown line ids are ignored, and line items are always
 * built from the trusted product catalog.
 */
import { createSlice } from '@reduxjs/toolkit';
import { buildCartItem } from '../data/products';
import { computeItemCount, computeSubtotal, computeTotal } from '../utils/cartMath';
import { clampQuantity, MAX_LINE_ITEMS } from '../utils/validators';

export function buildInitialState(items = []) {
  return {
    items: Array.isArray(items) ? items : [],
    drawerOpen: false,
    storageWarning: false,
  };
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: buildInitialState(),
  reducers: {
    /** payload: { productId, variant?, quantity? } */
    addItem(state, action) {
      const payload = action.payload || {};
      const incoming = buildCartItem(payload.productId, payload.variant, payload.quantity);
      if (!incoming) return;
      const existing = state.items.find((item) => item.id === incoming.id);
      if (existing) {
        existing.quantity = clampQuantity(existing.quantity + incoming.quantity);
      } else if (state.items.length < MAX_LINE_ITEMS) {
        state.items.push(incoming);
      }
    },
    /** payload: { id, quantity }. Non-integers are rejected, out-of-range values clamped. */
    updateQuantity(state, action) {
      const { id, quantity } = action.payload || {};
      if (!Number.isInteger(quantity)) return;
      const item = state.items.find((entry) => entry.id === id);
      if (!item) return;
      item.quantity = clampQuantity(quantity);
    },
    /** payload: { id } */
    removeItem(state, action) {
      const { id } = action.payload || {};
      state.items = state.items.filter((item) => item.id !== id);
    },
    clearCart(state) {
      state.items = [];
    },
    openDrawer(state) {
      state.drawerOpen = true;
    },
    closeDrawer(state) {
      state.drawerOpen = false;
    },
    setStorageWarning(state, action) {
      state.storageWarning = action.payload === true;
    },
  },
});

export const {
  addItem,
  updateQuantity,
  removeItem,
  clearCart,
  openDrawer,
  closeDrawer,
  setStorageWarning,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectItemCount = (state) => computeItemCount(state.cart.items);
export const selectItemSubtotal = (state, id) => {
  const item = state.cart.items.find((entry) => entry.id === id);
  return item ? computeSubtotal(item) : 0;
};
export const selectCartTotal = (state) => computeTotal(state.cart.items);
export const selectDrawerOpen = (state) => state.cart.drawerOpen;
export const selectStorageWarning = (state) => state.cart.storageWarning;

export default cartSlice.reducer;
