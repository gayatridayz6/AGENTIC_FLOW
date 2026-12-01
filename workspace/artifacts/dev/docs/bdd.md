# BDD Scenarios - CCP-4 (Basic UI: Product Catalog and Cart)

Scenario: AC-1 catalog shows static kids' products
Given the shop page is opened
When the catalog renders
Then 3-4 dummy kids' products are shown, each with an image, a title, a price and an "Add to Cart" button

Scenario: AC-2 adding to cart updates counter and summary
Given the cart is empty and the cart counter shows 0
When the user clicks "Add to Cart" on a product
Then the cart counter increases, and the cart summary lists the item with its quantity and line price and shows the correct total price

Scenario: AC-3 no complex integrations
Given the shop page is opened with no backend, no login and no stock data
When the user adds any product to the cart
Then the item is added instantly using only local in-memory state, with no network request, no login/guest handling and no out-of-stock validation
