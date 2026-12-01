// AC-1: Product Catalog Page (UI only) - static list of 3-4 kids' products with image, title, price, button.
import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../store/cartSlice';
import ProductList from '../components/ProductList';
import products from '../data/products';
import { formatPrice } from '../utils/priceUtils';

const renderCatalog = () => {
  const store = configureStore({ reducer: { cart: cartReducer } });
  return render(
    <Provider store={store}>
      <ProductList />
    </Provider>
  );
};

describe('AC-1 Product catalog', () => {
  it('shouldRenderImageTitlePriceAndAddButtonForEachProductWhenCatalogLoads', () => {
    renderCatalog();

    expect(products.length).toBeGreaterThanOrEqual(3);
    expect(products.length).toBeLessThanOrEqual(4);
    expect(screen.getAllByRole('button', { name: /add to cart/i })).toHaveLength(products.length);

    products.forEach((product) => {
      const card = within(screen.getByTestId(`product-${product.id}`));
      expect(card.getByRole('img', { name: product.title })).toHaveAttribute('src', product.image);
      expect(card.getByRole('heading', { name: product.title })).toBeInTheDocument();
      expect(card.getByText(formatPrice(product.price))).toBeInTheDocument();
      expect(card.getByRole('button', { name: /add to cart/i })).toBeInTheDocument();
    });
  });

  it.each([
    [12.99, '$12.99'],
    [19.5, '$19.50'],
    [24, '$24.00'],
    [0.1 + 0.2, '$0.30'],
  ])('shouldFormatPriceWithTwoDecimalsWhenPriceIs%p', (price, expected) => {
    expect(formatPrice(price)).toBe(expected);
  });

  it.each([[NaN], [-1], ['12.99'], [null], [undefined], [Infinity]])(
    'shouldFormatAsZeroWhenPriceIsInvalid%p',
    (price) => {
      expect(formatPrice(price)).toBe('$0.00');
    }
  );
});
