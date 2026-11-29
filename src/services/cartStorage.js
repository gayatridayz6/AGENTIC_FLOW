/**
 * cartStorage (design layer: repository)
 *
 * Small localStorage wrapper. It persists only { productId, variant, quantity }
 * per line under a namespaced key. On read the JSON is parsed inside try/catch,
 * schema-validated with sanitizeStoredCart and then re-hydrated from the trusted
 * product catalog, so titles, images and prices never come from storage.
 * Any failure results in an empty cart; nothing is logged.
 */
import { buildCartItem } from '../data/products';
import { MAX_STORED_CHARS, sanitizeStoredCart } from '../utils/validators';

export const STORAGE_KEY = 'kidscart:v1:cart';
const SCHEMA_VERSION = 1;

function getDefaultStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch (error) {
    // Accessing localStorage can itself throw (privacy mode, blocked storage).
    return null;
  }
}

/** Reduce full cart items to the minimal payload that is allowed to persist. */
export function toStoredCart(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item) => ({
    productId: item.productId,
    variant: { ...(item.variant || {}) },
    quantity: item.quantity,
  }));
}

/**
 * Returns validated, catalog-hydrated cart items, or [] when storage is
 * unavailable, empty, oversized, corrupt or tampered with.
 */
export function loadCart(storage = getDefaultStorage()) {
  if (!storage) return [];
  try {
    const text = storage.getItem(STORAGE_KEY);
    if (typeof text !== 'string' || text.length === 0 || text.length > MAX_STORED_CHARS) {
      return [];
    }
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || parsed.v !== SCHEMA_VERSION) return [];
    return sanitizeStoredCart(parsed.items)
      .map((entry) => buildCartItem(entry.productId, entry.variant, entry.quantity))
      .filter(Boolean);
  } catch (error) {
    return [];
  }
}

/** Persists the cart. Returns true on success, false on any storage failure. */
export function saveCart(items, storage = getDefaultStorage()) {
  if (!storage) return false;
  try {
    const payload = JSON.stringify({ v: SCHEMA_VERSION, items: toStoredCart(items) });
    if (payload.length > MAX_STORED_CHARS) return false;
    storage.setItem(STORAGE_KEY, payload);
    return true;
  } catch (error) {
    // Quota exceeded or storage disabled.
    return false;
  }
}

/** Removes the stored cart. Returns true on success. */
export function clearStoredCart(storage = getDefaultStorage()) {
  if (!storage) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    return false;
  }
}
