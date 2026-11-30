# BDD Scenarios - CCP-4 Basic UI: Simple Product Catalog and Cart Page

One scenario per acceptance criterion (spec.json). When = user action or render.

Scenario: AC-1 catalog shows 3-4 dummy kids' products
Given the static catalog contains 4 kids' products, each with an id, title, price in integer cents and a local image
When the page is rendered
Then 4 product cards are shown, each with an image (with alt text), a title, a formatted price and an "Add to Cart" button

Scenario: AC-2 clicking Add to Cart updates the counter and cart summary
Given the page is rendered and the cart is empty (counter shows 0, summary shows an empty-cart message and a total of $0.00)
When the user clicks "Add to Cart" on a product, and then clicks it again on the same product
Then the header counter increases to 1 and then 2, the cart summary lists one line for that product with quantity 2 and the line total, and the grand total equals the sum of the line totals computed in integer cents

Scenario: AC-3 no complex integrations
Given the app is rendered with the in-memory store only
When the user adds products to the cart, or an unknown product id is dispatched
Then no network request (fetch/XHR) is made, no login or guest state exists, adding is never blocked by stock, nothing is persisted to browser storage, and an unknown id leaves the cart unchanged
