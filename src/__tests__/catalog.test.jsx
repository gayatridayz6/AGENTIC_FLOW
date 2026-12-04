import { render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../store/cartSlice';
import App from '../App';
import formatPrice from '../services/formatPrice';
import { getProducts } from '../services/productService';

const makeStore = () => configureStore({ reducer: { cart: cartReducer } });

// AC-1: catalog shows 3-4 dummy kids' products with image, title, price, Add to Cart
describe('AC-1 product catalog', () => {
  it('shouldShowFourProductsWithImageTitlePriceAndButtonWhenPageLoads', () => {
    render(
      <Provider store={makeStore()}>
        <App />
      </Provider>
    );
    const cards = screen.getAllByTestId('product-card');
    expect(cards.length).toBeGreaterThanOrEqual(3);
    expect(cards.length).toBeLessThanOrEqual(4);
    cards.forEach((card) => {
      const utils = within(card);
      expect(utils.getByRole('img')).toHaveAttribute('src');
      expect(utils.getByRole('heading', { level: 3 })).not.toBeEmptyDOMElement();
      expect(utils.getByText(/^\$\d+\.\d{2}$/)).toBeInTheDocument();
      expect(utils.getByRole('button', { name: /add to cart/i })).toBeInTheDocument();
    });
    expect(screen.getByText('Teddy Bear')).toBeInTheDocument();
    expect(screen.getByText('$12.99')).toBeInTheDocument();
  });

  it('shouldProvideLocalImagesAndUniqueIdsWhenCatalogIsRead', () => {
    const products = getProducts();
    expect(products.length).toBeGreaterThanOrEqual(3);
    expect(products.length).toBeLessThanOrEqual(4);
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    products.forEach((p) => {
      expect(p.image).not.toMatch(/^https?:\/\//);
      expect(Number.isInteger(p.priceCents)).toBe(true);
    });
  });

  it.each([
    [1299, '$12.99'],
    [0, '$0.00'],
    [NaN, '$0.00'],
    [undefined, '$0.00'],
  ])('shouldFormatPriceAsUsdWhenCentsIs_%s', (cents, expected) => {
    expect(formatPrice(cents)).toBe(expected);
  });
});
