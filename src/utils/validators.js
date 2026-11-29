/**
 * cartValidators (design layer: dto)
 *
 * Pure validation helpers shared by the Redux slice, the persistence wrapper
 * and the UI. Nothing in here touches the DOM, storage or the network.
 */

export const MIN_QTY = 1;
export const MAX_QTY = 10;
export const MAX_LINE_ITEMS = 50;
export const MAX_STORED_CHARS = 8000;
export const PLACEHOLDER_IMAGE = '/images/placeholder.svg';

const SAFE_TEXT = /^[A-Za-z0-9 _-]{1,40}$/;
const SAFE_RELATIVE_URL = /^\/(?!\/)[A-Za-z0-9_\-./]*$/;

/** True only for integers in 1..10. */
export function isValidQuantity(quantity) {
  return Number.isInteger(quantity) && quantity >= MIN_QTY && quantity <= MAX_QTY;
}

/** Clamp an integer into 1..10; anything that is not an integer becomes 1. */
export function clampQuantity(quantity) {
  if (!Number.isInteger(quantity)) return MIN_QTY;
  return Math.min(MAX_QTY, Math.max(MIN_QTY, quantity));
}

/** Short, plain-text identifiers only (product ids, sizes, colors). */
export function isSafeText(value) {
  return typeof value === 'string' && SAFE_TEXT.test(value);
}

/**
 * Allows only same-origin relative paths ("/images/a.svg") or https URLs.
 * Rejects javascript:, data:, protocol-relative ("//host") and everything else.
 */
export function isSafeImageUrl(url) {
  if (typeof url !== 'string' || url.length === 0 || url.length > 500) return false;
  if (SAFE_RELATIVE_URL.test(url)) return !url.includes('..');
  if (!url.startsWith('https://')) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !/\s/.test(url);
  } catch (error) {
    return false;
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isValidVariant(variant) {
  if (!isPlainObject(variant)) return false;
  const { size, color } = variant;
  if (size !== undefined && !isSafeText(size)) return false;
  if (color !== undefined && !isSafeText(color)) return false;
  return true;
}

/**
 * Validates a full cart line item (the CartItemDTO used in Redux state):
 * { id, productId, title, image, variant, unitPriceCents, quantity }
 */
export function isValidCartItem(item) {
  if (!isPlainObject(item)) return false;
  const { id, productId, title, image, variant, unitPriceCents, quantity } = item;
  return (
    typeof id === 'string' && id.length > 0 && id.length <= 140 &&
    isSafeText(productId) &&
    typeof title === 'string' && title.length > 0 && title.length <= 120 &&
    isSafeImageUrl(image) &&
    isValidVariant(variant) &&
    Number.isInteger(unitPriceCents) && unitPriceCents >= 0 &&
    isValidQuantity(quantity)
  );
}

/**
 * Reduces untrusted parsed-JSON input to a safe list of
 * { productId, variant: {size?, color?}, quantity } entries.
 * Unknown keys are dropped, invalid entries and duplicates are discarded and
 * the list is capped at MAX_LINE_ITEMS. Never throws.
 */
export function sanitizeStoredCart(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const clean = [];
  for (const entry of raw) {
    if (clean.length >= MAX_LINE_ITEMS) break;
    if (!isPlainObject(entry)) continue;
    const { productId, quantity } = entry;
    const variant = entry.variant === undefined ? {} : entry.variant;
    if (!isSafeText(productId) || !isValidQuantity(quantity) || !isValidVariant(variant)) continue;
    const cleanVariant = {};
    if (variant.size !== undefined) cleanVariant.size = variant.size;
    if (variant.color !== undefined) cleanVariant.color = variant.color;
    const key = JSON.stringify([productId, cleanVariant.size || null, cleanVariant.color || null]);
    if (seen.has(key)) continue;
    seen.add(key);
    clean.push({ productId, variant: cleanVariant, quantity });
  }
  return clean;
}
