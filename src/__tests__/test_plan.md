# Test Plan - CCP-4 Basic UI: Product Catalog and Cart

Source: `workspace/artifacts/requirement/spec.json` (4 acceptance criteria, AC-1..AC-4 in spec order; `src/docs/bdd.md` labels them AC-0..AC-3).
Tools: Jest + React Testing Library. Each UI test renders `<App />` inside a `Provider` with a fresh `configureStore` built from the real `cartReducer` (the singleton in `store.js` is not used, so tests stay independent).

## Matrix

| AC | Positive | Edge | Failure | File |
|---|---|---|---|---|
| AC-1 Catalog shows 3-4 products with image, title, price, Add to Cart | shouldShowFourProductsWithImageTitlePriceAndButtonWhenPageLoads | shouldProvideLocalImagesAndUniqueIdsWhenCatalogIsRead | shouldFormatPriceAsUsdWhenCentsIs_% (it.each: 1299, 0, NaN, undefined) | catalog.test.jsx |
| AC-2 Add to Cart instantly adds item / counter | shouldShowCountOneWhenAddToCartIsClicked | shouldIncrementCountToTwoWhenSameProductIsAddedTwice | shouldIgnoreAddItemWhenPayloadIs_% (it.each: undefined, unknown id, number) | cart.test.jsx |
| AC-3 Cart summary lists items and total | shouldListItemsAndShowTotalWhenDifferentProductsAreAdded | shouldShowLinePriceAndTotalWhenQuantityIsTwoAndStateHasUnknownId | shouldShowEmptyMessageAndNoTotalWhenCartIsEmpty | cart.test.jsx |
| AC-4 No backend, login/guest, out-of-stock | shouldNotCallFetchWhenAppRendersAndItemIsAdded | shouldNotShowLoginOrStockUiWhenAppRenders | shouldHaveOnlyCartStateWhenStoreIsCreated | scope.test.jsx |

## Budget
- 12 `it` definitions (3 per AC, the cap). Two use `it.each` (4 + 3 rows), so Jest reports 12 - 2 + 7 = 17 test cases.
- Well under the hard cap of 60. The suite stays at the per-AC cap of 3 rather than the ~20-25 target because the spec has only 4 criteria.
- No tests for private helpers, CSS, or markup that no AC mentions.

## Notes
- `global.fetch` is `jest.fn()` from `src/setupTests.js`; AC-4 asserts it is never called.
- AC-4 is a scope constraint (see spec open question 4); it is tested as the absence of fetch calls, login/stock UI and extra store state.

## Known production bugs / observations
- Minor (non-failing): `selectCartItems` in `src/store/cartSelectors.js` returns a new array on every call, so react-redux logs a dev-mode warning ("Selector selectCartItems returned a different result...") in tests. Fix by memoizing with `createSelector`. Not covered by an AC; no test added.
- Observation only: `store.js` exports a singleton store with no factory, so tests build their own store from `cartReducer`.
- Observation: `MAX_QUANTITY` (99) cap in `cartSlice` is not mentioned by any AC, so it is deliberately not tested.
