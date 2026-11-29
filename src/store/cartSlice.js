import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { CartError, GENERIC_ERROR_MESSAGE, addItem, mergeItems } from '../services/cartService';
import { addGuestItem, clearGuestCart, loadGuestCart } from '../services/cartStorage';
import { isValidProductId, isValidQuantity, validateCartSchema } from '../utils/validators';
import { selectIsAuthenticated } from './authSlice';

export const computeCount = (items) => items.reduce((sum, entry) => sum + entry.quantity, 0);

export const initialState = {
  items: [],
  count: 0,
  statusByProduct: {}, // productId -> 'adding' | 'added' | 'error' | 'out_of_stock'
  error: null,
};

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity = 1 }, { getState, rejectWithValue }) => {
    if (!isValidProductId(productId) || !isValidQuantity(quantity)) {
      return rejectWithValue({ code: 'INVALID_INPUT', message: GENERIC_ERROR_MESSAGE });
    }
    try {
      if (selectIsAuthenticated(getState())) {
        const data = await addItem(productId, quantity);
        const items = data && validateCartSchema(data.items) ? data.items : null;
        const count = data && Number.isInteger(data.count) && data.count >= 0
          ? data.count
          : items
            ? computeCount(items)
            : null;
        return { items, count };
      }
      const items = addGuestItem(productId, quantity);
      return { items, count: computeCount(items) };
    } catch (err) {
      const code = err instanceof CartError ? err.code : 'UNKNOWN';
      const message = err instanceof CartError ? err.message : GENERIC_ERROR_MESSAGE;
      return rejectWithValue({ code, message });
    }
  }
);

// In-flight guard: only one guest-cart merge may run at a time.
let mergeInFlight = false;

// Replays the validated guest cart to the backend after login. Guest storage is cleared only
// after every item succeeded; on failure the guest cart is kept and a safe error is set.
export const mergeGuestCart = createAsyncThunk(
  'cart/mergeGuestCart',
  async (_arg, { getState, rejectWithValue }) => {
    try {
      if (!selectIsAuthenticated(getState())) {
        return rejectWithValue({ code: 'UNAUTHENTICATED', message: GENERIC_ERROR_MESSAGE });
      }
      const guestItems = loadGuestCart(); // schema-validated; [] when missing or corrupt
      if (guestItems.length === 0) return { items: null, count: null, merged: 0 };
      const data = await mergeItems(guestItems);
      const items = data && validateCartSchema(data.items) ? data.items : null;
      const count = data && Number.isInteger(data.count) && data.count >= 0
        ? data.count
        : items
          ? computeCount(items)
          : null;
      clearGuestCart();
      return { items, count, merged: guestItems.length };
    } catch (err) {
      const code = err instanceof CartError ? err.code : 'UNKNOWN';
      const message = err instanceof CartError ? err.message : GENERIC_ERROR_MESSAGE;
      return rejectWithValue({ code, message });
    } finally {
      mergeInFlight = false;
    }
  },
  {
    condition: () => {
      if (mergeInFlight) return false;
      mergeInFlight = true;
      return true;
    },
    dispatchConditionRejection: false,
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    hydrateGuestCart(state, action) {
      const items = validateCartSchema(action.payload) ? action.payload : [];
      state.items = items;
      state.count = computeCount(items);
    },
    resetAddStatus(state, action) {
      delete state.statusByProduct[String(action.payload)];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addToCart.pending, (state, action) => {
        state.statusByProduct[String(action.meta.arg.productId)] = 'adding';
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        const { items, count } = action.payload;
        if (items) state.items = items;
        if (count !== null) state.count = count;
        state.statusByProduct[String(action.meta.arg.productId)] = 'added';
      })
      .addCase(addToCart.rejected, (state, action) => {
        const payload = action.payload || {};
        state.statusByProduct[String(action.meta.arg.productId)] =
          payload.code === 'OUT_OF_STOCK' ? 'out_of_stock' : 'error';
        state.error = payload.message || GENERIC_ERROR_MESSAGE;
      })
      .addCase(mergeGuestCart.pending, (state) => {
        state.error = null;
      })
      .addCase(mergeGuestCart.fulfilled, (state, action) => {
        const { items, count } = action.payload;
        if (items) state.items = items;
        if (count !== null) state.count = count;
      })
      .addCase(mergeGuestCart.rejected, (state, action) => {
        const payload = action.payload || {};
        state.error = payload.message || GENERIC_ERROR_MESSAGE;
      });
  },
});

export const { hydrateGuestCart, resetAddStatus } = cartSlice.actions;

export const selectCartCount = (state) => state.cart.count;
export const selectAddStatus = (productId) => (state) =>
  state.cart.statusByProduct[String(productId)] || 'idle';

export default cartSlice.reducer;
