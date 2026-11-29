/**
 * Trusted, synthetic product catalog (design layer: dto).
 * Prices are integer cents. Images are same-origin placeholder illustrations
 * in public/images. This catalog is the only source of titles, images and
 * prices: values read back from localStorage are never trusted.
 */
import { clampQuantity, isSafeText, PLACEHOLDER_IMAGE } from '../utils/validators';

export const PRODUCTS = Object.freeze([
  {
    id: 'rocket-tee',
    title: 'Rocket Ship T-Shirt',
    image: '/images/rocket-tee.svg',
    priceCents: 1299,
    sizes: ['S', 'M', 'L'],
    colors: ['Blue', 'Green'],
  },
  {
    id: 'dino-plush',
    title: 'Friendly Dino Plush',
    image: '/images/dino-plush.svg',
    priceCents: 1899,
    sizes: [],
    colors: ['Green', 'Purple'],
  },
  {
    id: 'rainbow-bottle',
    title: 'Rainbow Water Bottle',
    image: '/images/rainbow-bottle.svg',
    priceCents: 999,
    sizes: ['Small', 'Large'],
    colors: ['Pink', 'Teal'],
  },
  {
    id: 'star-backpack',
    title: 'Starry Mini Backpack',
    image: '/images/star-backpack.svg',
    priceCents: 2450,
    sizes: [],
    colors: ['Yellow', 'Blue'],
  },
  {
    id: 'art-set',
    title: 'Super Sketch Art Set',
    image: '/images/art-set.svg',
    priceCents: 1575,
    sizes: [],
    colors: [],
  },
  {
    id: 'zoom-sneakers',
    title: 'Zoom Light-Up Sneakers',
    image: '/images/sneakers.svg',
    priceCents: 3499,
    sizes: ['11', '12', '13'],
    colors: ['Orange', 'Blue'],
  },
]);

export function getProductById(productId) {
  if (typeof productId !== 'string') return undefined;
  return PRODUCTS.find((product) => product.id === productId);
}

/** Stable identifier for one product + variant combination (a cart line). */
export function makeLineId(productId, variant = {}) {
  return `${productId}::${variant.size || '-'}::${variant.color || '-'}`;
}

/**
 * Builds a trusted cart line item from the catalog. Returns null for an
 * unknown product or a size/color the product does not offer.
 */
export function buildCartItem(productId, variant, quantity = 1) {
  const product = getProductById(productId);
  if (!product) return null;

  const requested = variant && typeof variant === 'object' ? variant : {};
  const cleanVariant = {};

  if (product.sizes.length > 0) {
    if (!isSafeText(requested.size) || !product.sizes.includes(requested.size)) return null;
    cleanVariant.size = requested.size;
  }
  if (product.colors.length > 0) {
    if (!isSafeText(requested.color) || !product.colors.includes(requested.color)) return null;
    cleanVariant.color = requested.color;
  }

  return {
    id: makeLineId(product.id, cleanVariant),
    productId: product.id,
    title: product.title,
    image: product.image || PLACEHOLDER_IMAGE,
    variant: cleanVariant,
    unitPriceCents: product.priceCents,
    quantity: clampQuantity(quantity),
  };
}
