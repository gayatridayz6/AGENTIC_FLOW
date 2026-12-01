// AC-3: No complex integrations - no backend APIs, no login/guest handling, no out-of-stock validation.
import React from 'react';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer, { addItem, selectCartItems } from '../store/cartSlice';
import store from '../store';
import App from '../App';

const freshStore = () => configureStore({ reducer: { cart: cartReducer } });

describe('AC-3 No complex integrations', () => {
  let fetchSpy;

  beforeEach(() => {
    fetchSpy = jest.fn();
    global.fetch = fetchSpy;
  });

  afterEach(() => {
    delete global.fetch;
  });

  it('shouldAddItemWithoutLoginOrBackendCallWhenGuestClicksAddToCart', () => {
    render(
      <Provider store={freshStore()}>
        <App />
      </Provider>
    );

    expect(screen.queryByText(/log ?in|sign ?in|login/i)).not.toBeInTheDocument();
    fireEvent.click(within(screen.getByTestId('product-p3')).getByRole('button', { name: /add to cart/i }));

    expect(screen.getByTestId('cart-item-p3')).toHaveTextContent('Building Blocks Set x 1 - $24.00');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('shouldKeepOnlyLocalCartStateWhenStoreIsCreated', () => {
    expect(Object.keys(store.getState())).toEqual(['cart']);
    expect(store.getState().cart).toEqual({ items: [] });
  });

  it('shouldAcceptAddsWithoutStockErrorWhenAddedBeyondQuantityCap', () => {
    const s = freshStore();
    for (let i = 0; i < 100; i += 1) s.dispatch(addItem({ id: 'p1' }));

    const items = selectCartItems(s.getState());
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(99);

    render(
      <Provider store={s}>
        <App />
      </Provider>
    );
    expect(screen.queryByText(/out of stock|unavailable|sold out/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Total: $1286.01');
  });
});
