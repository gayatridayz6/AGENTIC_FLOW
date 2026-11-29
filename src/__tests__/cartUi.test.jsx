/**
 * CCP-2 UI behaviour tests (AC1 - AC7). The real App, Redux store and cartService
 * are exercised together in jsdom; nothing is mocked.
 */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import App from '../App';
import CartItemRow from '../components/CartItemRow';
import { createCartStore } from '../store';
import { buildCartItem } from '../data/products';
import { loadCart, saveCart } from '../services/cartStorage';

const TEE_ID = 'rocket-tee::M::Blue';
const tee = (quantity = 1) => buildCartItem('rocket-tee', { size: 'M', color: 'Blue' }, quantity);
const dino = (quantity = 1) => buildCartItem('dino-plush', { color: 'Green' }, quantity);

function renderApp(initialItems = [], storeOptions = {}) {
  const store = createCartStore({ initialItems, persist: false, ...storeOptions });
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <App />
    </Provider>
  );
  return { store, user };
}

const cartIcon = () => screen.getByTestId('cart-icon');
const openDrawer = (user) => user.click(cartIcon());
const proceedButton = () => screen.getByRole('button', { name: 'Proceed to Checkout' });

describe('AC1 cart icon, live badge and drawer', () => {
  it('shouldShowBadgeWithTotalUnitsWhenCartHasItems', () => {
    renderApp([tee(2), dino(1)]);

    expect(cartIcon()).toHaveAccessibleName('Cart, 3 items');
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('3');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shouldUpdateBadgeLiveWhenItemsAreAddedAndHideItWhenCartIsEmpty', async () => {
    const { user } = renderApp([]);
    expect(screen.queryByTestId('cart-badge')).not.toBeInTheDocument();
    expect(cartIcon()).toHaveAccessibleName('Cart, 0 items');

    await user.click(screen.getByRole('button', { name: 'Add Rocket Ship T-Shirt to cart' }));
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('1');
    expect(cartIcon()).toHaveAccessibleName('Cart, 1 item');

    await user.click(screen.getByRole('button', { name: 'Add Rocket Ship T-Shirt to cart' }));
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('2');
  });

  it.each([
    ['the Escape key', (user) => user.keyboard('{Escape}')],
    ['the Close button', (user) => user.click(screen.getByRole('button', { name: 'Close cart' }))],
  ])('shouldOpenDrawerWhenIconClickedAndCloseItWhenUserPresses %s', async (_label, closeDrawer) => {
    const { user } = renderApp([tee(1)]);

    await openDrawer(user);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await closeDrawer(user);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('AC2 kid-friendly design (only the behaviour that is unit-testable)', () => {
  it('shouldLabelDialogMoveFocusInsideAndRestoreFocusToIconWhenDrawerCloses', async () => {
    const { user } = renderApp([tee(1)]);

    await openDrawer(user);
    expect(screen.getByRole('dialog')).toHaveAccessibleName(/Your Cart/);
    expect(screen.getByRole('button', { name: 'Close cart' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(cartIcon()).toHaveFocus();
  });
});

describe('AC3 view item details', () => {
  it('shouldShowImageTitleVariantUnitPriceAndSubtotalWhenDrawerIsOpen', async () => {
    const { user } = renderApp([tee(2)]);
    await openDrawer(user);

    const row = within(screen.getByTestId(`cart-item-${TEE_ID}`));
    expect(row.getByRole('img', { name: 'Rocket Ship T-Shirt' })).toHaveAttribute(
      'src',
      '/images/rocket-tee.svg'
    );
    expect(row.getByRole('heading', { name: 'Rocket Ship T-Shirt' })).toBeInTheDocument();
    expect(row.getByText('Size: M · Color: Blue')).toBeInTheDocument();
    expect(row.getByText('$12.99 each')).toBeInTheDocument();
    expect(row.getByLabelText('Subtotal for Rocket Ship T-Shirt')).toHaveTextContent('$25.98');
  });

  it.each([['javascript:alert(1)'], ['//evil.example/x.png']])(
    'shouldUsePlaceholderImageWhenItemImageUrlIsUnsafe (%s)',
    (unsafeUrl) => {
      const item = { ...tee(1), image: unsafeUrl };
      const store = createCartStore({ initialItems: [item], persist: false });
      render(
        <Provider store={store}>
          <ul>
            <CartItemRow item={item} />
          </ul>
        </Provider>
      );

      expect(screen.getByRole('img', { name: 'Rocket Ship T-Shirt' })).toHaveAttribute(
        'src',
        '/images/placeholder.svg'
      );
    }
  );

  it('shouldOmitSizeWhenProductHasNoSizeVariant', async () => {
    const { user } = renderApp([dino(1)]);
    await openDrawer(user);

    expect(screen.getByText('Color: Green')).toBeInTheDocument();
    expect(screen.queryByText(/Size:/)).not.toBeInTheDocument();
    expect(screen.getByText('$18.99 each')).toBeInTheDocument();
  });
});

describe('AC4 update quantity', () => {
  it('shouldRecalculateSubtotalTotalAndBadgeImmediatelyWhenPlusAndMinusAreClicked', async () => {
    const { user } = renderApp([tee(1)]);
    await openDrawer(user);
    const qty = () => screen.getByTestId(`qty-${TEE_ID}`);

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Rocket Ship T-Shirt' }));
    expect(qty()).toHaveTextContent('2');
    expect(screen.getByLabelText('Subtotal for Rocket Ship T-Shirt')).toHaveTextContent('$25.98');
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$25.98');
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Rocket Ship T-Shirt' }));
    expect(qty()).toHaveTextContent('1');
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$12.99');
  });

  it.each([
    [1, /^Decrease quantity/, /^Increase quantity/],
    [10, /^Increase quantity/, /^Decrease quantity/],
  ])(
    'shouldDisableOnlyTheBoundaryButtonWhenQuantityIs%i',
    async (quantity, disabledName, enabledName) => {
      const { user } = renderApp([tee(quantity)]);
      await openDrawer(user);

      expect(screen.getByRole('button', { name: disabledName })).toBeDisabled();
      expect(screen.getByRole('button', { name: enabledName })).toBeEnabled();
    }
  );
  // Reducer-level clamping / rejection of invalid quantities lives in cartLogic.test.js.
});

describe('AC5 remove item', () => {
  it('shouldRemoveOnlyTheClickedLineAndRecalculateTotalAndBadge', async () => {
    const { user } = renderApp([tee(1), dino(1)]);
    await openDrawer(user);

    await user.click(screen.getByRole('button', { name: 'Remove Rocket Ship T-Shirt' }));

    expect(screen.queryByTestId(`cart-item-${TEE_ID}`)).not.toBeInTheDocument();
    expect(screen.getByTestId('cart-item-dino-plush::-::Green')).toBeInTheDocument();
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$18.99');
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('1');
  });

  it('shouldPersistRemovalWhenStoreUsesLocalStorage', async () => {
    saveCart([tee(1), dino(1)]);
    const store = createCartStore(); // hydrates from localStorage and persists changes
    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );
    await openDrawer(user);

    await user.click(screen.getByRole('button', { name: 'Remove Rocket Ship T-Shirt' }));

    expect(loadCart().map((item) => item.productId)).toEqual(['dino-plush']);
  });
  // Removing an unknown id is covered at reducer level in cartLogic.test.js.
});

describe('AC6 empty state', () => {
  it('shouldShowFriendlyMessageContinueShoppingAndDisabledCheckoutWhenCartIsEmpty', async () => {
    const { user } = renderApp([]);
    await openDrawer(user);

    expect(screen.getByText('Your cart is empty!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue Shopping' })).toBeInTheDocument();
    expect(proceedButton()).toBeDisabled();
    expect(screen.queryByRole('list', { name: 'Items in your cart' })).not.toBeInTheDocument();
  });

  it('shouldCloseDrawerAndShowProductListWhenContinueShoppingIsClicked', async () => {
    window.history.pushState({}, '', '/checkout');
    const { user } = renderApp([]);
    expect(screen.getByRole('heading', { name: /Checkout/ })).toBeInTheDocument();

    await openDrawer(user);
    await user.click(screen.getByRole('button', { name: 'Continue Shopping' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
    expect(screen.getByRole('heading', { name: /Fun Stuff for Kids/ })).toBeInTheDocument();
  });

  it('shouldShowEmptyStateWhenLastItemIsRemoved', async () => {
    const { user } = renderApp([dino(1)]);
    await openDrawer(user);

    await user.click(screen.getByRole('button', { name: 'Remove Friendly Dino Plush' }));

    expect(screen.getByText('Your cart is empty!')).toBeInTheDocument();
    expect(proceedButton()).toBeDisabled();
    expect(screen.queryByTestId('cart-badge')).not.toBeInTheDocument();
  });
});

describe('AC7 proceed to checkout', () => {
  it('shouldCloseDrawerAndNavigateToCheckoutWhenProceedIsClicked', async () => {
    const { user } = renderApp([tee(1)]);
    await openDrawer(user);
    expect(proceedButton()).toBeEnabled();

    await user.click(proceedButton());

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.location.pathname).toBe('/checkout');
    expect(screen.getByRole('heading', { name: /Checkout/ })).toBeInTheDocument();
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('1');
  });

  it('shouldBlockNavigationWhenCartIsEmptyAndProceedIsClicked', async () => {
    const { user } = renderApp([]);
    await openDrawer(user);

    await user.click(proceedButton());

    expect(proceedButton()).toBeDisabled();
    expect(window.location.pathname).toBe('/');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
