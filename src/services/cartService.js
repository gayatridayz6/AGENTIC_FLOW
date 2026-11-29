/**
 * cartService (design layer: service)
 *
 * Pure helpers (computeSubtotal, computeTotal, formatPrice, clampQuantity) and
 * thin dispatch-facing operations used by the UI components.
 */
import { addItem, removeItem, updateQuantity } from '../store/cartSlice';
import { computeItemCount, computeSubtotal, computeTotal, formatPrice } from '../utils/cartMath';
import { clampQuantity, MAX_QTY, MIN_QTY } from '../utils/validators';

export { computeItemCount, computeSubtotal, computeTotal, formatPrice, clampQuantity };

/** Text for the cart icon label, e.g. "Cart, 3 items". */
export function describeCartCount(count) {
  const safe = Number.isInteger(count) && count > 0 ? count : 0;
  return `Cart, ${safe} ${safe === 1 ? 'item' : 'items'}`;
}

/** Add a catalog product (with chosen variant) to the cart. */
export function addToCart(dispatch, productId, variant, quantity = 1) {
  return dispatch(addItem({ productId, variant, quantity }));
}

/** Change a line quantity by +1 / -1 within the allowed 1..10 range. */
export function changeQuantity(dispatch, item, delta) {
  if (!item || !Number.isInteger(delta)) return undefined;
  const next = item.quantity + delta;
  if (next < MIN_QTY || next > MAX_QTY) return undefined;
  return dispatch(updateQuantity({ id: item.id, quantity: next }));
}

export function removeFromCart(dispatch, id) {
  return dispatch(removeItem({ id }));
}
