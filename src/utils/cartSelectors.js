import { createSelector } from '@reduxjs/toolkit';
import products from '../data/products';

// Pure, memoized selectors. Totals are derived in integer cents; nothing derived is stored.
const selectRawItems = (state) => state.cart.items;

export const selectCartItems = createSelector([selectRawItems], (items) => {
  const lines = [];
  for (const { id, quantity } of items) {
    const product = products.find((p) => p.id === id);
    if (!product) continue;
    lines.push({
      id,
      title: product.title,
      unitPriceCents: product.priceCents,
      quantity,
      lineTotalCents: product.priceCents * quantity,
    });
  }
  return lines;
});

export function selectCartCount(state) {
  return selectRawItems(state).reduce((sum, item) => sum + item.quantity, 0);
}

export function selectCartTotalCents(state) {
  return selectCartItems(state).reduce((sum, line) => sum + line.lineTotalCents, 0);
}
