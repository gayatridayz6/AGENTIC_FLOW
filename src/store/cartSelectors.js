import { getProductById } from '../services/productService';

export const selectCartItems = (state) =>
  state.cart.items
    .map(({ productId, quantity }) => {
      const product = getProductById(productId);
      if (!product) return null;
      return {
        productId,
        title: product.title,
        quantity,
        lineCents: product.priceCents * quantity,
      };
    })
    .filter(Boolean);

export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

// Total in integer cents, derived from state plus the trusted catalog.
export const selectCartTotal = (state) =>
  selectCartItems(state).reduce((sum, item) => sum + item.lineCents, 0);
