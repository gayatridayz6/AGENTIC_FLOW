import { render, screen, within, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import App from '../App';
import CartSummary from '../components/CartSummary';
import cartReducer, { addLocalItem, MAX_QUANTITY, MAX_CART_ENTRIES } from '../store/cartSlice';
import { kidsProducts } from '../data/kidsProducts';

jest.mock('react-toastify', () => ({
  ToastContainer: () => null,
  toast: { success: jest.fn() },
}));

const makeStore = () => configureStore({ reducer: { cart: cartReducer } });

const renderWithStore = (ui, store = makeStore()) => ({
  store,
  ...render(<Provider store={store}>{ui}</Provider>),
});

describe('AC-2 clicking Add to Cart instantly updates the local cart counter', () => {
  it('shouldIncreaseCartCounterImmediatelyWhenAddToCartIsClicked', () => {
    const { store } = renderWithStore(<App />);
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');

    const button = screen.getByRole('button', { name: 'Add Colorful Toy Blocks to cart' });
    fireEvent.click(button);
    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');

    fireEvent.click(button);
    expect(screen.getByTestId('cart-count')).toHaveTextContent('2');
    expect(store.getState().cart.items).toEqual([{ productId: 'k-2001', quantity: 2 }]);
  });

  it('shouldCapQuantityAndDistinctEntriesWhenLimitsAreReached', () => {
    const store = makeStore();

    for (let i = 0; i < MAX_QUANTITY + 5; i += 1) store.dispatch(addLocalItem('k-2001'));
    expect(store.getState().cart.items[0].quantity).toBe(MAX_QUANTITY);
    expect(store.getState().cart.count).toBe(MAX_QUANTITY);

    const fullStore = makeStore();
    for (let i = 0; i < MAX_CART_ENTRIES + 5; i += 1) fullStore.dispatch(addLocalItem(`p-${i}`));
    expect(fullStore.getState().cart.items).toHaveLength(MAX_CART_ENTRIES);
    expect(fullStore.getState().cart.count).toBe(MAX_CART_ENTRIES);
  });

  it.each([
    ['undefined', undefined],
    ['a string with illegal characters', 'k 2001<script>'],
  ])('shouldIgnoreAddWhenProductIdIsInvalid (%s)', (_label, badId) => {
    const store = makeStore();
    store.dispatch(addLocalItem(badId));
    expect(store.getState().cart).toEqual({ items: [], count: 0 });
  });
});

describe('AC-3 cart summary lists added items and the total price', () => {
  it('shouldListItemsWithQuantityLineTotalAndSummedTotalWhenItemsAdded', () => {
    renderWithStore(<App />);

    // one product twice (19.99 x 2) and another once (8.50)
    const blocks = screen.getByRole('button', { name: 'Add Colorful Toy Blocks to cart' });
    fireEvent.click(blocks);
    fireEvent.click(blocks);
    fireEvent.click(screen.getByRole('button', { name: 'Add Animal Picture Book to cart' }));

    const summary = within(screen.getByRole('region', { name: 'Cart summary' }));
    const lines = summary.getAllByRole('listitem');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toHaveTextContent('Colorful Toy Blocks');
    expect(lines[0]).toHaveTextContent('x 2');
    expect(lines[0]).toHaveTextContent('$39.98');
    expect(lines[1]).toHaveTextContent('Animal Picture Book');
    expect(lines[1]).toHaveTextContent('x 1');
    expect(lines[1]).toHaveTextContent('$8.50');
    expect(summary.getByTestId('cart-total')).toHaveTextContent('$48.48');
    expect(screen.getByTestId('cart-count')).toHaveTextContent('3');
  });

  it('shouldShowEmptyMessageAndZeroTotalWhenCartIsEmpty', () => {
    renderWithStore(<CartSummary products={kidsProducts} />);

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$0.00');
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it.each([
    ['product is unknown to the catalogue', [{ id: 'other', name: 'Other', price: 5 }], 0],
    ['price is negative', [{ id: 'k-2001', name: 'Blocks', price: -3 }], 1],
  ])('shouldShowZeroTotalWhenCartLineIsUnpriceable (%s)', (_label, products, expectedLines) => {
    const store = makeStore();
    store.dispatch(addLocalItem('k-2001'));
    renderWithStore(<CartSummary products={products} />, store);

    expect(screen.getByTestId('cart-total')).toHaveTextContent('$0.00');
    expect(screen.queryAllByRole('listitem')).toHaveLength(expectedLines);
  });
});
