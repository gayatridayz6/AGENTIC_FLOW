/**
 * Pure money helpers. Prices are integer cents everywhere in state and are
 * only formatted for display at render time. Kept in its own module so the
 * Redux slice and cartService can both use it without an import cycle.
 */

const usdFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Unit price x quantity, in integer cents. */
export function computeSubtotal(item) {
  if (!item) return 0;
  return item.unitPriceCents * item.quantity;
}

/** Sum of all line subtotals, in integer cents. */
export function computeTotal(items) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, item) => sum + computeSubtotal(item), 0);
}

/** Total number of units across all lines (drives the badge). */
export function computeItemCount(items) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/** 1999 -> "$19.99". Non-integer or negative input is shown as $0.00. */
export function formatPrice(cents) {
  if (!Number.isInteger(cents) || cents < 0) return usdFormatter.format(0);
  return usdFormatter.format(cents / 100);
}
