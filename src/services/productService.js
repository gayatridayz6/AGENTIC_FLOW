import productsData from './productsData';

// Synchronous in-memory accessor. Single source of truth for price lookups.
export function getProducts() {
  return productsData;
}

export function getProductById(id) {
  if (typeof id !== 'string') return undefined;
  return productsData.find((p) => p.id === id);
}
