// Minimal input validators for the local catalogue/cart flow.

const PRODUCT_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const LOCAL_IMAGE_RE = /^\/images\/[A-Za-z0-9._/-]+\.(svg|png|jpe?g|webp)$/;

export function isValidProductId(id) {
  return typeof id === 'string' && PRODUCT_ID_RE.test(id);
}

// Allows only same-origin static paths under /images/ or http(s) URLs.
export function isSafeImageUrl(url) {
  if (typeof url !== 'string') return false;
  if (url.startsWith('//')) return false;
  if (url.startsWith('/')) {
    return LOCAL_IMAGE_RE.test(url) && !url.split('/').includes('..');
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (e) {
    return false;
  }
}
