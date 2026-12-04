# BDD Scenarios - CCP-4 Basic UI: Product Catalog and Cart

Scenario: AC-0 catalog displays 3-4 kids' products
Given the product catalog page is opened
When the page loads
Then 4 dummy kids' products are displayed, each with an image, title, price and an "Add to Cart" button

Scenario: AC-1 clicking Add to Cart adds the item to the cart
Given the product catalog page is displayed and the cart is empty
When the user clicks "Add to Cart" on a product
Then the item is instantly added to the cart and the cart count shows 1

Scenario: AC-2 cart summary lists items and total price
Given one or more items have been added to the cart
When the cart summary section is viewed
Then it lists the added items with quantity and line price and shows the total price

Scenario: AC-3 no backend, login or out-of-stock handling
Given this basic version of the feature
When it is built
Then no backend APIs are called, no login/guest state exists and no out-of-stock validation is performed
