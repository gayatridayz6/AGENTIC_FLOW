# BDD Scenarios: CCP-2 Kids' Shopping Cart Web UI

Stack note: React 18 + Redux Toolkit, client-side only. "HTTP method and path" from the generic
BDD format is replaced by UI actions and store actions. Design endpoints map as follows:
`GET /cart` = open the drawer, `PUT /cart/items/:id/quantity` = `updateQuantity`,
`DELETE /cart/items/:id` = `removeItem`, `POST /checkout` = navigate to `/checkout`.

Conventions: prices are integer cents (shown as USD), quantity range is 1..10.

---

Scenario: AC1 cart icon with live counter badge opens a responsive drawer
Given the page is loaded and the cart holds "Rocket Ship T-Shirt" x2 and "Friendly Dino Plush" x1
When the user looks at the navigation bar
Then a cart icon button labelled "Cart, 3 items" is visible with a badge showing 3
And when the user clicks the cart icon a slide-out drawer (role=dialog) opens, full-width on phones and about 420px wide on larger screens
And when the user adds one more item or removes an item the badge updates immediately without a reload
And when the cart is empty the badge is hidden

Scenario: AC2 bright, kid-friendly design
Given the application styles (src/styles.css) are loaded
When the cart drawer and product list are rendered
Then a playful rounded font stack with a safe fallback is applied
And pastel and vibrant accent colors from CSS custom properties are used with generous spacing
And text/background contrast meets WCAG AA (4.5:1), focus outlines are visible and touch targets are at least 44px

Scenario: AC3 view item details
Given the cart contains "Rocket Ship T-Shirt" (size M, color Blue, 1299 cents) with quantity 2
When the cart drawer is opened
Then the row shows the product image with alt text "Rocket Ship T-Shirt"
And the title "Rocket Ship T-Shirt", the variant "Size: M · Color: Blue", the unit price "$12.99 each"
And the subtotal "$25.98" (unit price x quantity)
And any unsafe image URL (javascript:, data:, protocol-relative) is replaced by the placeholder image

Scenario: AC4 update quantity with +/- and instant total recalculation
Given the cart contains one line item with unit price 1299 cents and quantity 1
When the user clicks "+" on that item
Then the quantity becomes 2, the subtotal becomes "$25.98" and the cart total becomes "$25.98" immediately
And when the user clicks "-" the quantity returns to 1 and the total to "$12.99"
And the "-" button is disabled at quantity 1 and the "+" button is disabled at quantity 10
And dispatching updateQuantity with 0, 11, 2.5, NaN or an unknown id never leaves the 1..10 range (out-of-range clamped, non-integers and unknown ids ignored)

Scenario: AC5 remove an item
Given the cart contains "Rocket Ship T-Shirt" and "Friendly Dino Plush"
When the user clicks the "Remove Rocket Ship T-Shirt" button next to the first item
Then only that line item disappears from the drawer
And the cart total and the header badge are recalculated immediately
And the change is persisted so a reload does not bring the item back
And removing an unknown item id leaves the cart unchanged

Scenario: AC6 empty state
Given the cart has no items
When the user opens the cart drawer
Then a friendly message "Your cart is empty!" is shown instead of an item list
And a "Continue Shopping" button is shown
And clicking "Continue Shopping" closes the drawer and shows the product list at "/"
And the "Proceed to Checkout" button is disabled

Scenario: AC7 proceed to checkout call to action
Given the cart contains at least one item and the drawer is open
When the user looks at the bottom of the cart summary
Then a prominent "Proceed to Checkout" button is visible below the total
And clicking it closes the drawer and navigates to the fixed internal route "/checkout" (placeholder page)
And when the cart is empty the button is disabled and navigation is blocked
