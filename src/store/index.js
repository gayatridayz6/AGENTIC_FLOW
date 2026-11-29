import { configureStore } from '@reduxjs/toolkit';
import cartReducer, { buildInitialState, selectCartItems, setStorageWarning } from './cartSlice';
import { loadCart, saveCart } from '../services/cartStorage';

/**
 * Creates the app store. Cart lines are hydrated from validated storage and
 * every change to the line items is persisted through cartStorage.
 * Pass persist:false (and initialItems) for isolated store instances.
 */
export function createCartStore({ initialItems, persist = true } = {}) {
  const items = initialItems !== undefined ? initialItems : persist ? loadCart() : [];
  const store = configureStore({
    reducer: { cart: cartReducer },
    preloadedState: { cart: buildInitialState(items) },
  });

  if (persist) {
    let lastItems = selectCartItems(store.getState());
    store.subscribe(() => {
      const state = store.getState();
      const currentItems = selectCartItems(state);
      if (currentItems === lastItems) return;
      lastItems = currentItems;
      const saved = saveCart(currentItems);
      if (saved === state.cart.storageWarning) {
        store.dispatch(setStorageWarning(!saved));
      }
    });
  }

  return store;
}

export const store = createCartStore();
export default store;
