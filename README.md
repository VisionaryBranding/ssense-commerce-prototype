# SSENSE Final Upgrade

Run:

```bash
npm.cmd install
npm.cmd run dev
```

Upgrades added in this version:

- Product data moved out of App.jsx into `src/data/products.js`
- Clean URL syncing with browser history for home, shop, sale, product, wishlist, bag, checkout, account, editorial, and search pages
- Product pages now open at `/product/product-id`
- Back/forward browser buttons now work
- Demo checkout flow: shipping, payment, review
- Account page with saved sizes, wishlist count, and recently viewed products
- Existing bag/wishlist/theme persistence kept intact
- SSENSE branding kept

This keeps the same design you liked, but makes the structure closer to a real production app.

## Image order cleaned

All products have been reviewed so the first image is the default card image and the second image is the hover image.

```txt
images[0] = default product card image
images[1] = hover image
images[2] = extra product page image
```

The homepage hero no longer says "April 15"; it now uses "New Season".


## Footer and cookies update

- Footer links are now clickable.
- Client service/company links open polished info panels.
- Shop/footer navigation routes to real pages.
- Cookie banner includes Accept all, Reject optional, Save choices, Customize, and Cookie settings.
- Cookie choices are saved in localStorage.


## Product expansion update

Added 14 more products across sale, menswear, womenswear, everything else, outerwear, tops, bottoms, denim, shoes, and accessories. The sale page now has many more products instead of only two.


## Click routing fix

Fixed a blank-screen bug caused by URL-like footer/hero targets in the state-based router. Buttons can now safely use either `shop` or `/shop` style targets.


## All nav buttons fix

Fixed top navigation buttons like Menswear, Womenswear, Everything else, and Sale so they route to the shop/sale page without a white screen. The router now understands route names, URL-style strings, and nav objects.


## Shop crash + refresh fix

Fixed the `Cannot read properties of undefined (reading 'audience')` crash in the Shop component. Also added safer local path handling so refreshing `/shop`, `/sale`, etc. does not break the state-router flow.


## Product text/image consistency fix

Fixed the accessories product that said "buckle belt" while showing a bag image. It is now named and described as a black nylon buckle crossbody bag so the card image and product text match.


## Full product consistency pass

Adjusted multiple product names/descriptions so cards no longer describe one item while showing a clearly different type of product. Also added an image fallback style for any external image that fails to load.


## More unique images update

Reassigned product image arrays to reduce obvious duplicate cards in the grid and added 6 extra products with additional image sets.


## Clean product rebuild

Rebuilt the whole product list from scratch with fewer over-specific names, fewer repeated product cards, and more reliable image/name matching. Products are intentionally named broadly enough to match the available fashion imagery.


## Stable local hover images

Replaced the product catalogue with local generated SVG product visuals. This removes random/mismatched Unsplash photos and fixes hover states because every product now has:
- matching default image
- matching hover image
- matching product-page image

Files live in `public/images/generated`.


## Cookie button behavior fix

After accepting/saving/rejecting cookies, the small bottom-left "Cookies" button no longer comes back. Cookie settings can still be reopened from the footer.
