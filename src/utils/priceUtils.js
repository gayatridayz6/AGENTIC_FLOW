// Pure helpers for price/quantity validation, integer-cent arithmetic and formatting.
export const MAX_QUANTITY = 99;

export function isValidPrice(price) {
  return typeof price === 'number' && Number.isFinite(price) && price >= 0;
}

export function isValidQuantity(quantity) {
  return Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY;
}

// Convert a decimal price to integer cents (safe rounding). Returns 0 for invalid input.
export function toCents(price) {
  return isValidPrice(price) ? Math.round(price * 100) : 0;
}

export function lineTotalCents(price, quantity) {
  if (!isValidPrice(price) || !isValidQuantity(quantity)) return 0;
  return toCents(price) * quantity;
}

export function totalCents(items) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, item) => sum + lineTotalCents(item.price, item.quantity), 0);
}

export function formatCents(cents) {
  const safe = Number.isFinite(cents) && cents >= 0 ? Math.round(cents) : 0;
  return `$${(safe / 100).toFixed(2)}`;
}

export function formatPrice(price) {
  return formatCents(toCents(price));
}
