/**
 * CCP-2 pure logic tests: Redux reducers, integer-cent money math (cartMath via
 * cartService), validators and route resolution. Nothing is mocked.
 */
import cartReducer, { buildInitialState, removeItem, updateQuantity } from '../store/cartSlice';
import {
  computeItemCount,
  computeSubtotal,
  computeTotal,
  formatPrice,
} from '../services/cartService';
import { buildCartItem } from '../data/products';
import { isSafeImageUrl, sanitizeStoredCart } from '../utils/validators';
import { resolveRoute } from '../services/navigation';

const tee = (quantity = 1) => buildCartItem('rocket-tee', { size: 'M', color: 'Blue' }, quantity);
const dino = (quantity = 1) => buildCartItem('dino-plush', { color: 'Green' }, quantity);

describe('AC4 reducer enforces the 1..10 quantity range', () => {
  const TEE_ID = 'rocket-tee::M::Blue';

  it.each([
    ['clamps a value below range up to 1', { id: TEE_ID, quantity: 0 }, 1],
    ['clamps a value above range down to 10', { id: TEE_ID, quantity: 11 }, 10],
    ['ignores a non-integer quantity', { id: TEE_ID, quantity: 2.5 }, 5],
    ['ignores an unknown line id', { id: 'nope', quantity: 3 }, 5],
  ])('shouldKeepQuantityInRangeWhenUpdateQuantity %s', (_label, payload, expected) => {
    const state = buildInitialState([tee(5)]);

    const next = cartReducer(state, updateQuantity(payload));

    expect(next.items[0].quantity).toBe(expected);
  });
});

describe('AC5 reducer removal', () => {
  it('shouldLeaveCartUnchangedWhenRemovingUnknownId', () => {
    const state = buildInitialState([tee(1), dino(1)]);

    const unchanged = cartReducer(state, removeItem({ id: 'does-not-exist' }));
    const removed = cartReducer(state, removeItem({ id: 'rocket-tee::M::Blue' }));

    expect(unchanged.items).toEqual(state.items);
    expect(removed.items.map((item) => item.productId)).toEqual(['dino-plush']);
  });
});

describe('AC3/AC4 money math in integer cents', () => {
  it('shouldComputeSubtotalTotalAndCountAsIntegersWithoutFloatDrift', () => {
    // 10c + 20c would be 0.30000000000000004 in floating-point dollars.
    const items = [
      { unitPriceCents: 10, quantity: 1 },
      { unitPriceCents: 20, quantity: 1 },
      { unitPriceCents: 1099, quantity: 3 },
    ];

    expect(computeSubtotal(items[2])).toBe(3297);
    expect(computeTotal(items)).toBe(3327);
    expect(Number.isInteger(computeTotal(items))).toBe(true);
    expect(computeItemCount(items)).toBe(5);
    expect([computeTotal(null), computeItemCount(undefined), computeSubtotal(undefined)]).toEqual([0, 0, 0]);
    expect([formatPrice(1299), formatPrice(100000), formatPrice(-5)]).toEqual(['$12.99', '$1,000.00', '$0.00']);
  });
});

describe('AC7 route resolution', () => {
  it.each([
    ['/checkout', '/checkout'],
    ['//evil.example/phish', '/'],
  ])('shouldResolveToKnownRouteOnlyWhenPathIs %s', (path, expected) => {
    expect(resolveRoute(path)).toBe(expected);
  });
});

describe('validators reject bad input', () => {
  it.each([
    ['/images/a.svg', true],
    ['javascript:alert(1)', false],
    ['//evil.example/x.png', false],
    ['data:image/png;base64,AAAA', false],
  ])('shouldClassifyImageUrlWhenUrlIs %s', (url, expected) => {
    expect(isSafeImageUrl(url)).toBe(expected);
  });

  it.each([
    ['an unknown product', 'nope', {}],
    ['a size the product does not offer', 'rocket-tee', { size: 'XXL', color: 'Blue' }],
    ['unsafe variant text', 'rocket-tee', { size: 'M', color: '<script>' }],
  ])('shouldReturnNullWhenBuildingCartItemFor %s', (_label, productId, variant) => {
    expect(buildCartItem(productId, variant, 1)).toBeNull();
  });

  it('shouldDropInvalidAndDuplicateEntriesWhenSanitizingStoredCart', () => {
    const valid = { productId: 'dino-plush', variant: { color: 'Green' }, quantity: 2 };
    const raw = [
      valid,
      { ...valid }, // duplicate line
      { productId: 'art-set', quantity: 99 }, // out of range
      { productId: 'art-set', quantity: 2.5 }, // non-integer
      { productId: '<b>', quantity: 1 }, // unsafe id
      { productId: 'art-set', variant: 'x', quantity: 1 }, // bad variant shape
      'junk',
      null,
    ];

    expect(sanitizeStoredCart(raw)).toEqual([valid]);
    expect(sanitizeStoredCart('not an array')).toEqual([]);
  });
});
