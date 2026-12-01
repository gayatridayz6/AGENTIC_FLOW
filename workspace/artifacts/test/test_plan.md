# Test Plan - CCP-4 Basic UI: Simple Product Catalog and Cart Page

Phase 4 (Testing). Framework: Jest + React Testing Library. Tests live in `src/__tests__/`. A fresh Redux store is created per test where state is involved.

## AC-to-test matrix

| AC | Positive | Edge | Failure |
|---|---|---|---|
| AC-1 Product catalog (3-4 products with image, title, price, Add to Cart button) | `catalog.test.jsx` shouldRenderImageTitlePriceAndAddButtonForEachProductWhenCatalogLoads | shouldFormatPriceWithTwoDecimalsWhenPriceIs (it.each: 12.99, 19.5, 24, 0.1+0.2) | shouldFormatAsZeroWhenPriceIsInvalid (it.each: NaN, -1, '12.99', null, undefined, Infinity) |
| AC-2 Add to Cart updates counter, summary list and total | `cart.test.jsx` shouldUpdateCounterSummaryAndTotalWhenAddToCartClicked | shouldIncrementQuantityAndSumTotalWhenSameAndDifferentProductsAdded | shouldLeaveCartUnchangedWhenPayloadIs (it.each: unknown id, missing id, null, undefined); shouldReturnZeroTotalWhenPriceAndQuantityAre (it.each: negative/NaN/string price, quantity 0/1.5/100) |
| AC-3 No backend, no login/guest handling, no out-of-stock validation | `scope.test.jsx` shouldAddItemWithoutLoginOrBackendCallWhenGuestClicksAddToCart | shouldKeepOnlyLocalCartStateWhenStoreIsCreated | shouldAcceptAddsWithoutStockErrorWhenAddedBeyondQuantityCap |

## Counts
- Test files: 3 (`catalog.test.jsx`, `cart.test.jsx`, `scope.test.jsx`)
- Total tests (as executed, with `it.each` expanded): 26 (hard cap 60, target 40)
- AC-1: 11, AC-2: 12, AC-3: 3
- Test definitions (`it`/`it.each` blocks): AC-1 3, AC-2 4, AC-3 3. AC-2 has one extra block because it has two separate failure inputs (invalid add payloads and invalid price/quantity).

## Coverage (`npx jest --coverage`)
Statements 98.11, Branches 96.66, Functions 96.15, Lines 100. The threshold is 70% and it is met. `src/index.jsx` is excluded by jest config.

## Known production bugs / observations
None found. Notes:
- Quantity is capped silently at 99 per item (`MAX_QUANTITY`). Further adds are ignored without any message. This is consistent with AC-3 (no stock validation) but is an undocumented limit.
- `selectCartTotal` in `cartSlice.js` is not used by any component (low-value dead export, not tested).
