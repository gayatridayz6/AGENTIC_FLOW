/**
 * CCP-2 persistence tests (supports AC5 "a reload does not bring the item back").
 * Uses the real jsdom localStorage; failures are injected through a throwing
 * storage object or by spying on Storage.prototype.setItem (restored in setupTests).
 */
import { loadCart, saveCart, STORAGE_KEY } from '../services/cartStorage';
import { buildCartItem } from '../data/products';
import { addItem } from '../store/cartSlice';
import { createCartStore } from '../store';

const tee = (quantity = 1) => buildCartItem('rocket-tee', { size: 'M', color: 'Blue' }, quantity);
const dino = (quantity = 1) => buildCartItem('dino-plush', { color: 'Green' }, quantity);

describe('cartStorage', () => {
  it('shouldPersistOnlyMinimalPayloadAndRehydrateFromCatalogWhenRoundTripping', () => {
    expect(saveCart([tee(2), dino(1)])).toBe(true);

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    expect(stored.items[0]).toEqual({
      productId: 'rocket-tee',
      variant: { size: 'M', color: 'Blue' },
      quantity: 2,
    });
    expect(loadCart()).toEqual([tee(2), dino(1)]);
  });

  it.each([
    ['malformed JSON', '{not json'],
    ['an unsupported schema version', '{"v":2,"items":[]}'],
    ['an oversized payload', 'x'.repeat(8001)],
  ])('shouldReturnEmptyCartWhenStoredValueIs %s', (_label, raw) => {
    window.localStorage.setItem(STORAGE_KEY, raw);

    expect(loadCart()).toEqual([]);
  });

  it('shouldTakePriceAndTitleFromCatalogWhenStoredPayloadIsTampered', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        v: 1,
        items: [
          {
            productId: 'rocket-tee',
            variant: { size: 'M', color: 'Blue' },
            quantity: 2,
            unitPriceCents: 1,
            title: '<img src=x onerror=alert(1)>',
          },
          { productId: 'rocket-tee', variant: { size: 'M', color: 'Blue' }, quantity: 99 },
        ],
      })
    );

    const items = loadCart();

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ title: 'Rocket Ship T-Shirt', unitPriceCents: 1299, quantity: 2 });
  });

  it('shouldFailSafelyWhenStorageIsUnavailableOrThrows', () => {
    const throwingStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => {},
    };

    expect(saveCart([tee(1)], throwingStorage)).toBe(false);
    expect(loadCart(throwingStorage)).toEqual([]);
    expect(saveCart([tee(1)], null)).toBe(false);
    expect(loadCart(null)).toEqual([]);
  });

  it('shouldFlagStorageWarningWhenSaveFailsAndClearItOnceSavingRecovers', () => {
    const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });
    const store = createCartStore({ initialItems: [] });

    store.dispatch(addItem({ productId: 'art-set', variant: {}, quantity: 1 }));
    expect(store.getState().cart.storageWarning).toBe(true);

    setItem.mockRestore();
    store.dispatch(addItem({ productId: 'art-set', variant: {}, quantity: 1 }));
    expect(store.getState().cart.storageWarning).toBe(false);
    expect(loadCart()).toHaveLength(1);
  });
});
