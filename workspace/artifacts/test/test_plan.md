# Test Plan - CCP-4 Basic UI: Simple Product Catalog and Cart Page

Stack: React 18 + Redux Toolkit, tested with Jest + React Testing Library (stack override of the JUnit template).
Live tests: `src/__tests__/`. Archive copy: `workspace/artifacts/test/src/__tests__/` (identical).
Each test builds a fresh store via `createStore()`; no test depends on another.

## AC to test matrix

Test names are `should{Expected}When{Condition}`. `it.each` rows are counted as one test definition each (inputs are variations).

### AC1 - Static catalog of 3-4 kids' products with image, title, price and Add to Cart button (`catalog.test.jsx`)
| Type | Test | Notes |
|---|---|---|
| Positive | `shouldRenderThreeToFourProductCardsWhenCatalogRendered` | 3-4 cards; each has img (src, alt), title heading, formatted price, Add to Cart button |
| Edge | `shouldFormatPriceCorrectlyWhenCentsIs_%p` (`it.each`, 10 rows) | 5 -> $0.05, 100 -> $1.00, 0, negative, non-integer, NaN, undefined, numeric string (A7) |
| Failure/data guard | `shouldHaveUniqueIdsAndIntegerCentsWhenCatalogLoaded` | unique ids, integer positive cents, title and image present |

### AC2 - Add to Cart updates counter and cart summary with total (`cart.test.jsx`)
| Type | Test | Notes |
|---|---|---|
| Positive | `shouldUpdateCounterAndSummaryWhenAddToCartClicked` | empty state (0, empty message, $0.00), then one click: counter 1, one line, Qty 1, total |
| Edge | `shouldIncrementQuantityAndSumIntegerCentsWhenSameProductAddedTwiceAndAnotherAdded` | A3 one line per product with Qty 2; total 4597 cents = $45.97 (A7) |
| Failure | `shouldUseCatalogPriceWhenPayloadCarriesTamperedPriceAndQuantity` | reducer ignores payload price/quantity/title (threat A04) |

### AC3 - No complex integrations (`noIntegrations.test.jsx`)
| Type | Test | Notes |
|---|---|---|
| Positive | `shouldMakeNoNetworkOrStorageCallsWhenProductsAdded` | fetch, XHR open and Storage.setItem never called; localStorage, sessionStorage and cookie empty (A5, A6) |
| Edge | `shouldAddWithoutLoginOrStockLimitWhenNoAuthStateExists` | store has only `cart`; no `stock` field; 25 adds never disable the button; no login/guest/out-of-stock/checkout UI |
| Failure | `shouldLeaveCartUnchangedWhenPayloadIs_%s` (`it.each`, 6 rows) | unknown string id, unknown object id, null, undefined, number, object without id |

## Budget check
- Test definitions: 9 (3 per AC, within the max of 3). Executed cases including `it.each` rows: 23. Well under the target of 40 and cap of 60.
- Coverage expectation: all production modules in `src/` (except excluded `index.jsx`) are exercised through the App render and reducer tests, except the `ErrorBoundary` error branch and the `selectCartItems` unknown-id `continue` branch. Expected to exceed the 70% threshold; Phase 5 confirms.

## Known production risks (recorded, not tested, not fixed)
1. `formatPrice` silently returns `$0.00` for non-integer, NaN, undefined or string input. Safe (no NaN shown) but it can hide a data bug. Behaviour is pinned by the edge test.
2. `package.json` lists `axios`, `react-toastify` and `react-scripts` dependencies. `axios` and `react-toastify` are unused in `src/` and `axios` conflicts in spirit with AC3 (no backend). Recommend removing unused dependencies (design.json: "add only the dependencies needed"). Also, the `npm test` script uses plain `jest`, while `react-scripts` is present but not used for tests.
3. `selectCartCount` counts every raw cart item, while `selectCartItems` and `selectCartTotalCents` drop ids missing from the catalog. This cannot diverge today because the reducer rejects unknown ids, but a future reducer change could make the counter and total disagree.
4. `ErrorBoundary` in `App.jsx` (design security control, generic message) has no live test. Skipped under the budget rule (no AC covers it, and coverage is not the goal). It also does not log errors, which is consistent with the design.
5. Design mentions an ESLint `react/no-danger` rule and a CSP recommendation. Neither is configured in the repo, so they are not verified by these tests. No `dangerouslySetInnerHTML` is used in `src/` (manual read).
6. Cart quantity has no upper bound (25 adds tested; larger is unbounded). Acceptable for this basic version (A4: no remove/decrement).
