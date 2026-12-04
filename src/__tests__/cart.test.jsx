import { render, screen, fireEvent, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer, { addItem } from '../store/cartSlice';
import { selectCartItems, selectCartCount, selectCartTotal } from '../store/cartSelectors';
import App from '../App';

const makeStore = (preloadedState) =>
  configureStore({ reducer: { cart: cartReducer }, preloadedState });

const renderApp = (store = makeStore()) => {
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  return store;
};

const clickAddFor = (title) => {
  const card = screen.getByText(title).closest('[data-testid="product-card"]');
  fireEvent.click(within(card).getByRole('button', { name: /add to cart/i }));
};

// AC-2: clicking Add to Cart instantly adds the item to the cart / counter
describe('AC-2 add to cart', () => {
  it('shouldShowCountOneWhenAddToCartIsClicked', () => {
    renderApp();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('Cart items: 0');
    clickAddFor('Teddy Bear');
    expect(screen.getByTestId('cart-count')).toHaveTextContent('Cart items: 1');
  });

  it('shouldIncrementCountToTwoWhenSameProductIsAddedTwice', () => {
    const store = renderApp();
    clickAddFor('Toy Race Car');
    clickAddFor('Toy Race Car');
    expect(screen.getByTestId('cart-count')).toHaveTextContent('Cart items: 2');
    expect(store.getState().cart.items).toEqual([{ productId: 'p3', quantity: 2 }]);
  });

  it.each([[undefined], ['not-a-product'], [42]])(
    'shouldIgnoreAddItemWhenPayloadIs_%s',
    (payload) => {
      const store = makeStore();
      store.dispatch(addItem(payload));
      expect(store.getState().cart.items).toEqual([]);
    }
  );
});

// AC-3: cart summary lists added items and the total price
describe('AC-3 cart summary', () => {
  it('shouldListItemsAndShowTotalWhenDifferentProductsAreAdded', () => {
    renderApp();
    clickAddFor('Teddy Bear'); // 12.99
    clickAddFor('Jigsaw Puzzle'); // 15.49
    const list = screen.getByRole('list', { name: /cart items/i });
    const rows = within(list).getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('Teddy Bear x 1 - $12.99');
    expect(rows[1]).toHaveTextContent('Jigsaw Puzzle x 1 - $15.49');
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Total: $28.48');
  });

  it('shouldShowLinePriceAndTotalWhenQuantityIsTwoAndStateHasUnknownId', () => {
    const preloaded = { cart: { items: [{ productId: 'p1', quantity: 2 }, { productId: 'ghost', quantity: 5 }] } };
    const store = makeStore(preloaded);
    expect(selectCartItems(store.getState())).toEqual([
      { productId: 'p1', title: 'Teddy Bear', quantity: 2, lineCents: 2598 },
    ]);
    expect(selectCartTotal(store.getState())).toBe(2598);
    expect(selectCartCount(store.getState())).toBe(7);
    renderApp(store);
    expect(screen.getByText(/Teddy Bear x 2 - \$25\.98/)).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('Total: $25.98');
  });

  it('shouldShowEmptyMessageAndNoTotalWhenCartIsEmpty', () => {
    renderApp();
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
    expect(screen.queryByTestId('cart-total')).not.toBeInTheDocument();
    expect(screen.queryByRole('list', { name: /cart items/i })).not.toBeInTheDocument();
  });
});
