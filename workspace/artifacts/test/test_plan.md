# Test Plan: CCP-2 Kids' Shopping Cart Web UI

Phase 4 (Testing). Stack: React 18 + Redux Toolkit, Jest 29, @testing-library/react, user-event, jest-dom (jsdom).
Production code under test: `workspace/artifacts/dev/src/` (identical copy at repo-root `src/`).

## Layout (copy verbatim to repo-root `src/`)

| File | Purpose |
|---|---|
| `src/setupTests.js` | Imports `@testing-library/jest-dom`; clears localStorage, resets URL to `/` before each test; restores spies after each test |
| `src/__tests__/cartUi.test.jsx` | Integration tests of the real `App` + real store (AC1-AC7), nothing mocked |
| `src/__tests__/cartLogic.test.js` | Reducers, integer-cent money math, validators, route resolution |
| `src/__tests__/cartStorage.test.js` | localStorage persistence, corrupt/tampered JSON, storage failure |

Each UI test builds a fresh store (`createCartStore({ initialItems, persist: false })`), so tests are independent. Tests that need persistence use real jsdom localStorage, cleared in `beforeEach`.

## Budget

28 `it` blocks expanding to about 43 test cases via `it.each`; at most 3 blocks per AC (support tests listed separately). Under the 60 cap.

## AC matrix

Test IDs are `file :: test name`. U = cartUi.test.jsx, L = cartLogic.test.js, S = cartStorage.test.js.

| AC | Positive | Edge | Failure |
|---|---|---|---|
| AC1 Cart icon, live badge, drawer | U :: shouldShowBadgeWithTotalUnitsWhenCartHasItems (badge 3, label "Cart, 3 items") | U :: shouldUpdateBadgeLiveWhenItemsAreAddedAndHideItWhenCartIsEmpty (hidden at 0, singular "1 item", live update) | U :: shouldOpenDrawerWhenIconClickedAndCloseItWhenUserPresses (it.each Escape / Close button) |
| AC2 Kid-friendly design | U :: shouldLabelDialogMoveFocusInsideAndRestoreFocusToIconWhenDrawerCloses (accessibility behaviour only) | n/a | n/a |
| AC3 View item details | U :: shouldShowImageTitleVariantUnitPriceAndSubtotalWhenDrawerIsOpen | U :: shouldOmitSizeWhenProductHasNoSizeVariant | U :: shouldUsePlaceholderImageWhenItemImageUrlIsUnsafe (it.each javascript:, //host); L :: shouldClassifyImageUrlWhenUrlIs |
| AC4 Update quantity | U :: shouldRecalculateSubtotalTotalAndBadgeImmediatelyWhenPlusAndMinusAreClicked | U :: shouldDisableOnlyTheBoundaryButtonWhenQuantityIs (1 disables "-", 10 disables "+") | L :: shouldKeepQuantityInRangeWhenUpdateQuantity (it.each 0, 11, 2.5, unknown id) |
| AC5 Remove item | U :: shouldRemoveOnlyTheClickedLineAndRecalculateTotalAndBadge | U :: shouldPersistRemovalWhenStoreUsesLocalStorage | L :: shouldLeaveCartUnchangedWhenRemovingUnknownId |
| AC6 Empty state | U :: shouldShowFriendlyMessageContinueShoppingAndDisabledCheckoutWhenCartIsEmpty | U :: shouldShowEmptyStateWhenLastItemIsRemoved | U :: shouldCloseDrawerAndShowProductListWhenContinueShoppingIsClicked (navigation from /checkout back to /) |
| AC7 Proceed to Checkout | U :: shouldCloseDrawerAndNavigateToCheckoutWhenProceedIsClicked | L :: shouldResolveToKnownRouteOnlyWhenPathIs (it.each, rejects `//evil.example`) | U :: shouldBlockNavigationWhenCartIsEmptyAndProceedIsClicked |

Cross-cutting support tests (not tied to a single AC, they back AC3/AC4/AC5 safety and the coverage threshold):

| Area | Tests |
|---|---|
| cartStorage | S :: shouldPersistOnlyMinimalPayloadAndRehydrateFromCatalogWhenRoundTripping; S :: shouldReturnEmptyCartWhenStoredValueIs (it.each malformed JSON, wrong schema version, oversized); S :: shouldTakePriceAndTitleFromCatalogWhenStoredPayloadIsTampered; S :: shouldFailSafelyWhenStorageIsUnavailableOrThrows; S :: shouldFlagStorageWarningWhenSaveFailsAndClearItOnceSavingRecovers |
| money math (AC3/AC4) | L :: shouldComputeSubtotalTotalAndCountAsIntegersWithoutFloatDrift (also asserts formatPrice for 1299, 100000, negative) |
| validators / catalog | L :: shouldReturnNullWhenBuildingCartItemFor (it.each unknown product, bad size, unsafe text); L :: shouldDropInvalidAndDuplicateEntriesWhenSanitizingStoredCart |

### Notes on AC coverage

- AC2 (bright, kid-friendly design) is a visual/CSS criterion. By the budget rules CSS values are not tested; a single behavioural accessibility test (dialog name, focus move, focus restore) stands in. Visual review remains a manual/Phase 6 check.
- AC4 "dropdown" alternative is not implemented (the +/- buttons are), so only +/- is tested.
- Several failure cases for AC4/AC5 live at reducer level because the UI makes the invalid action unreachable (disabled buttons, ids come from rendered rows).

## Known production bugs

No functional defects were confirmed from reading the code; the suite is written against the documented behaviour in `bdd.md`. Tests were not executed in this phase (Phase 5 runs them). Low-severity observations, reported and not fixed, and not covered by extra tests:

1. `addItem` silently ignores a new line once 50 lines exist (`MAX_LINE_ITEMS`) while `ProductCard` still opens the drawer, so the child gets no feedback. Reachable only through variant combinations (e.g. 3 sizes x 2 colors on a few products), so low severity.
2. `formatPrice` renders negative or non-integer cents as `$0.00` instead of surfacing the error; `computeItemCount`/`computeSubtotal` trust `quantity`/`unitPriceCents` without validation (items always come from `buildCartItem`, so only a direct store preload can feed bad values).
3. The header brand link and browser Back (`popstate`) change the route without closing an open drawer; the drawer then overlays the new page. Minor UX inconsistency; the spec does not cover it.
4. AC2 cannot be verified by Jest (colors, font stack, 44px targets, 420px width are CSS only).

## Self check

- Every AC1..AC7 is listed above and has at least one linked test.
- Max 3 `it` blocks per AC in the matrix (support tests shared across ACs are listed separately); total is well under 60.
- Production code was not modified; only `workspace/artifacts/test/` was written.
- Coverage expectation (not measured): every `src/` module except `src/index.jsx` is exercised through the real `App` (components, navigation, store, slice, services, utils, catalog) plus direct logic/storage tests, so the 70% global threshold is plausibly met.
