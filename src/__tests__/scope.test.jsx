import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../store/cartSlice';
import App from '../App';

const makeStore = () => configureStore({ reducer: { cart: cartReducer } });

const renderApp = (store = makeStore()) => {
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  return store;
};

// AC-4: no backend APIs, no login/guest state, no out-of-stock validation
describe('AC-4 out-of-scope features are absent', () => {
  it('shouldNotCallFetchWhenAppRendersAndItemIsAdded', () => {
    renderApp();
    fireEvent.click(screen.getAllByRole('button', { name: /add to cart/i })[0]);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('shouldNotShowLoginOrStockUiWhenAppRenders', () => {
    renderApp();
    expect(screen.queryByText(/log ?in|sign ?in|guest|out of stock|sold out/i)).not.toBeInTheDocument();
    screen.getAllByRole('button', { name: /add to cart/i }).forEach((btn) => {
      expect(btn).toBeEnabled();
    });
  });

  it('shouldHaveOnlyCartStateWhenStoreIsCreated', () => {
    const store = makeStore();
    expect(Object.keys(store.getState())).toEqual(['cart']);
    expect(Object.keys(store.getState().cart)).toEqual(['items']);
  });
});
