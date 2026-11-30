// AC2: Add to Cart updates the header counter and the cart summary (lines + total).
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import App from '../App';
import products from '../data/products';
import { createStore } from '../store';
import { addItem } from '../store/cartSlice';
import { selectCartCount, selectCartTotalCents } from '../utils/cartSelectors';

const [bear, blocks] = products;

function renderApp(store = createStore()) {
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  return { user, store };
}

const addButton = (product) => screen.getByRole('button', { name: `Add ${product.title} to cart` });
const summary = () => screen.getByRole('region', { name: 'Cart Summary' });
const counter = () => screen.getByLabelText(/^Cart items:/);

describe('AC2 - add to cart and cart summary', () => {
  it('shouldUpdateCounterAndSummaryWhenAddToCartClicked', async () => {
    const { user } = renderApp();

    // Empty state
    expect(counter()).toHaveTextContent('0');
    expect(within(summary()).getByText('Your cart is empty.')).toBeInTheDocument();
    expect(within(summary()).getByText(/Total:/)).toHaveTextContent('Total: $0.00');

    await user.click(addButton(bear));

    expect(counter()).toHaveTextContent('1');
    expect(within(summary()).queryByText('Your cart is empty.')).not.toBeInTheDocument();
    const lines = within(summary()).getAllByRole('listitem');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toHaveTextContent(bear.title);
    expect(lines[0]).toHaveTextContent('Qty: 1');
    expect(lines[0]).toHaveTextContent('$12.99');
    expect(within(summary()).getByText(/Total:/)).toHaveTextContent('Total: $12.99');
  });

  it('shouldIncrementQuantityAndSumIntegerCentsWhenSameProductAddedTwiceAndAnotherAdded', async () => {
    const { user, store } = renderApp();

    await user.click(addButton(bear));
    await user.click(addButton(bear));
    await user.click(addButton(blocks));

    expect(counter()).toHaveTextContent('3');
    const lines = within(summary()).getAllByRole('listitem');
    expect(lines).toHaveLength(2); // one line per product, not duplicate lines
    expect(lines[0]).toHaveTextContent(bear.title);
    expect(lines[0]).toHaveTextContent('Qty: 2');
    expect(lines[0]).toHaveTextContent('$25.98'); // 2 x 1299
    expect(lines[1]).toHaveTextContent(blocks.title);
    expect(lines[1]).toHaveTextContent('Qty: 1');
    // 2598 + 1999 = 4597 cents
    expect(within(summary()).getByText(/Total:/)).toHaveTextContent('Total: $45.97');
    expect(selectCartTotalCents(store.getState())).toBe(4597);
    expect(selectCartCount(store.getState())).toBe(3);
  });

  it('shouldUseCatalogPriceWhenPayloadCarriesTamperedPriceAndQuantity', () => {
    const store = createStore();

    store.dispatch(addItem({ id: bear.id, priceCents: 1, quantity: 999, title: 'Hacked' }));

    expect(selectCartCount(store.getState())).toBe(1);
    expect(selectCartTotalCents(store.getState())).toBe(bear.priceCents);
    expect(store.getState().cart.items).toEqual([{ id: bear.id, quantity: 1 }]);
  });
});
