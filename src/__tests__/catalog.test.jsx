import { render, screen, within, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import App from '../App';
import ProductCard from '../components/ProductCard';
import cartReducer from '../store/cartSlice';

jest.mock('react-toastify', () => ({
  ToastContainer: () => null,
  toast: { success: jest.fn() },
}));

const makeStore = () => configureStore({ reducer: { cart: cartReducer } });

const renderWithStore = (ui, store = makeStore()) => ({
  store,
  ...render(<Provider store={store}>{ui}</Provider>),
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('AC-1 catalog shows 3-4 static kids products with image, title, price and Add to Cart', () => {
  it('shouldShowFourProductsWithImageTitlePriceAndAddButton', () => {
    renderWithStore(<App />);

    const cards = screen.getAllByTestId('product-card');
    expect(cards).toHaveLength(4);

    const expected = [
      ['Colorful Toy Blocks', '$19.99'],
      ['Animal Picture Book', '$8.50'],
      ['Kids Water Bottle', '$12.00'],
      ['Plush Teddy Bear', '$24.95'],
    ];
    expected.forEach(([name, price], i) => {
      const card = within(cards[i]);
      expect(card.getByRole('img', { name })).toHaveAttribute('src', expect.stringMatching(/^\/images\/kids\//));
      expect(card.getByRole('heading', { level: 3 })).toHaveTextContent(name);
      expect(card.getByText(price)).toBeInTheDocument();
      expect(card.getByRole('button', { name: `Add ${name} to cart` })).toBeEnabled();
    });
  });

  it.each([
    ['javascript scheme', 'javascript:alert(1)'],
    ['missing url', undefined],
  ])('shouldShowNeutralPlaceholderWhenImageUrlIsUnsafe (%s)', (_label, imageUrl) => {
    renderWithStore(
      <ul>
        <ProductCard product={{ id: 'k-9', name: 'Mystery Toy', price: 5, imageUrl }} />
      </ul>
    );

    expect(screen.getByTestId('image-placeholder')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Mystery Toy');
    expect(screen.getByText('$5.00')).toBeInTheDocument();
  });
});

describe('AC-4 basic version needs no backend, login/guest state or stock validation', () => {
  it('shouldMakeNoNetworkRequestAndUseNoBrowserStorageWhenAddingToCart', () => {
    const originalFetch = window.fetch;
    window.fetch = jest.fn();
    const xhrOpen = jest.spyOn(XMLHttpRequest.prototype, 'open');
    const getItem = jest.spyOn(Storage.prototype, 'getItem');
    const setItem = jest.spyOn(Storage.prototype, 'setItem');

    try {
      renderWithStore(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Add Plush Teddy Bear to cart' }));

      expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
      expect(window.fetch).not.toHaveBeenCalled();
      expect(xhrOpen).not.toHaveBeenCalled();
      expect(getItem).not.toHaveBeenCalled();
      expect(setItem).not.toHaveBeenCalled();
    } finally {
      window.fetch = originalFetch;
    }
  });

  it.each([
    ['inStock is false', false],
  ])('shouldKeepAddButtonEnabledAndAddItemWhen (%s)', (_label, inStock) => {
    const { store } = renderWithStore(
      <ul>
        <ProductCard product={{ id: 'k-8', name: 'Sold Out Robot', price: 10, imageUrl: '/images/kids/bear.svg', inStock }} />
      </ul>
    );
    const button = screen.getByRole('button', { name: 'Add Sold Out Robot to cart' });

    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(store.getState().cart.count).toBe(1);
    expect(toast.success).toHaveBeenCalledWith('Added to cart');
  });

  it('shouldNotRequireLoginOrGuestStateToShopWhenAppRenders', () => {
    const { store } = renderWithStore(<App />);

    expect(Object.keys(store.getState())).toEqual(['cart']);
    expect(screen.queryByText(/log ?in|sign ?in|guest/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Add Kids Water Bottle to cart' }));
    expect(store.getState().cart.items).toEqual([{ productId: 'k-2003', quantity: 1 }]);
  });
});
