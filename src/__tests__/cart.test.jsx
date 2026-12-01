// AC-2: Cart Action & UI - Add to Cart instantly updates a counter and a cart summary with items and total.
import React from 'react';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer, { addItem } from '../store/cartSlice';
import App from '../App';
import { lineTotalCents, totalCents } from '../utils/priceUtils';

const renderApp = () => {
  const store = configureStore({ reducer: { cart: cartReducer } });
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  return store;
};

const clickAdd = (productId) =>
  fireEvent.click(within(screen.getByTestId(`product-${productId}`)).getByRole('button', { name: /add to cart/i }));

describe('AC-2 Cart action and UI', () => {
  it('shouldUpdateCounterSummaryAndTotalWhenAddToCartClicked', () => {
    renderApp();
    expect(screen.getByTestId('cart-empty')).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Total: $0.00');

    clickAdd('p1');

    expect(screen.getByTestId('cart-counter')).toHaveTextContent('Cart: 1');
    expect(screen.getByTestId('cart-item-p1')).toHaveTextContent('Toy Race Car x 1 - $12.99');
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Total: $12.99');
    expect(screen.queryByTestId('cart-empty')).not.toBeInTheDocument();
  });

  it('shouldIncrementQuantityAndSumTotalWhenSameAndDifferentProductsAdded', () => {
    renderApp();

    clickAdd('p1');
    clickAdd('p1');
    clickAdd('p2');

    expect(screen.getByTestId('cart-counter')).toHaveTextContent('Cart: 3');
    expect(screen.getByTestId('cart-item-p1')).toHaveTextContent('Toy Race Car x 2 - $25.98');
    expect(screen.getByTestId('cart-item-p2')).toHaveTextContent('Plush Teddy Bear x 1 - $19.50');
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Total: $45.48');
  });

  describe('shouldIgnoreInvalidInputWhenAddingOrPricing', () => {
    it.each([
      ['unknown id', { id: 'nope' }],
      ['missing id', {}],
      ['null payload', null],
      ['undefined payload', undefined],
    ])('shouldLeaveCartUnchangedWhenPayloadIs %s', (_label, payload) => {
      const state = cartReducer(undefined, addItem(payload));
      expect(state.items).toEqual([]);
    });

    it.each([
      [-1, 1],
      [NaN, 1],
      ['5', 1],
      [5, 0],
      [5, 1.5],
      [5, 100],
    ])('shouldReturnZeroTotalWhenPriceAndQuantityAre %p and %p', (price, quantity) => {
      expect(lineTotalCents(price, quantity)).toBe(0);
      expect(totalCents([{ price, quantity }])).toBe(0);
      expect(totalCents(null)).toBe(0);
    });
  });
});
