// AC3: no backend/network, no login or guest state, no out-of-stock validation, no persistence.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import App from '../App';
import products from '../data/products';
import { createStore } from '../store';
import { addItem } from '../store/cartSlice';

function renderApp(store = createStore()) {
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  return { user, store };
}

describe('AC3 - no complex integrations', () => {
  let originalFetch;
  let xhrOpen;
  let setItem;

  beforeEach(() => {
    originalFetch = global.fetch;
    global.fetch = jest.fn();
    xhrOpen = jest.spyOn(XMLHttpRequest.prototype, 'open');
    setItem = jest.spyOn(Storage.prototype, 'setItem');
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('shouldMakeNoNetworkOrStorageCallsWhenProductsAdded', async () => {
    const { user } = renderApp();

    for (const product of products) {
      await user.click(screen.getByRole('button', { name: `Add ${product.title} to cart` }));
    }

    expect(global.fetch).not.toHaveBeenCalled();
    expect(xhrOpen).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
    expect(window.localStorage).toHaveLength(0);
    expect(window.sessionStorage).toHaveLength(0);
    expect(document.cookie).toBe('');
  });

  it('shouldAddWithoutLoginOrStockLimitWhenNoAuthStateExists', async () => {
    const { user, store } = renderApp();
    const button = screen.getByRole('button', { name: `Add ${products[0].title} to cart` });

    // Only the cart slice exists: no auth/user/guest/stock state.
    expect(Object.keys(store.getState())).toEqual(['cart']);
    products.forEach((p) => expect(p).not.toHaveProperty('stock'));

    for (let i = 0; i < 25; i += 1) {
      await user.click(button);
    }

    expect(button).toBeEnabled();
    expect(store.getState().cart.items).toEqual([{ id: products[0].id, quantity: 25 }]);
    expect(screen.queryByText(/out of stock|sold out|unavailable|log ?in|sign ?in|guest/i)).toBeNull();
    expect(screen.queryByRole('button', { name: /log ?in|sign ?in|checkout/i })).toBeNull();
  });

  it.each([
    ['unknown string id', 'does-not-exist'],
    ['unknown object id', { id: 'does-not-exist' }],
    ['null', null],
    ['undefined', undefined],
    ['number', 42],
    ['object without id', { title: 'Plush Bear' }],
  ])('shouldLeaveCartUnchangedWhenPayloadIs_%s', (_label, payload) => {
    const store = createStore();
    store.dispatch(addItem(products[1].id));
    const before = store.getState();

    store.dispatch(addItem(payload));

    expect(store.getState()).toEqual(before);
    expect(store.getState().cart.items).toEqual([{ id: products[1].id, quantity: 1 }]);
  });
});
