// AC1: static catalog of 3-4 kids' products with image, title, price and Add to Cart button.
import { render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import ProductList from '../components/ProductList';
import products from '../data/products';
import { formatPrice } from '../utils/priceFormatter';
import { createStore } from '../store';

function renderCatalog() {
  return render(
    <Provider store={createStore()}>
      <ProductList />
    </Provider>
  );
}

describe('AC1 - product catalog', () => {
  it('shouldRenderThreeToFourProductCardsWhenCatalogRendered', () => {
    renderCatalog();
    const region = screen.getByRole('region', { name: 'Products' });
    const cards = within(region).getAllByRole('listitem');

    expect(cards.length).toBeGreaterThanOrEqual(3);
    expect(cards.length).toBeLessThanOrEqual(4);
    expect(cards).toHaveLength(products.length);

    cards.forEach((card, index) => {
      const product = products[index];
      const image = within(card).getByRole('img');
      expect(image).toHaveAttribute('src', product.image);
      expect(image).toHaveAttribute('alt', product.title);
      expect(within(card).getByRole('heading', { name: product.title })).toBeInTheDocument();
      expect(within(card).getByText(formatPrice(product.priceCents))).toBeInTheDocument();
      expect(
        within(card).getByRole('button', { name: `Add ${product.title} to cart` })
      ).toHaveTextContent('Add to Cart');
    });
  });

  it.each([
    [1299, '$12.99'],
    [749, '$7.49'],
    [5, '$0.05'],
    [100, '$1.00'],
    [0, '$0.00'],
    [-150, '-$1.50'],
    [1.5, '$0.00'], // non-integer cents fall back to zero
    [NaN, '$0.00'],
    [undefined, '$0.00'],
    ['1299', '$0.00'], // numeric strings are not accepted
  ])('shouldFormatPriceCorrectlyWhenCentsIs_%p', (cents, expected) => {
    expect(formatPrice(cents)).toBe(expected);
  });

  it('shouldHaveUniqueIdsAndIntegerCentsWhenCatalogLoaded', () => {
    const ids = products.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    products.forEach((p) => {
      expect(Number.isInteger(p.priceCents)).toBe(true);
      expect(p.priceCents).toBeGreaterThan(0);
      expect(p.title).toBeTruthy();
      expect(p.image).toBeTruthy();
    });
  });
});
