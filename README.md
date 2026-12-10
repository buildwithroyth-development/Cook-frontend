# Cook with Sangeetha – storefront

React (Vite) version of the customer-facing shop. The admin portal is not part of this repo.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

## Layout

- `src/pages/` – one file per screen
- `src/components/` – header, footer, product card, listing, quick view
- `src/lib/` – cart, wishlist, coupons, orders, search, storage
- `src/data/catalog.js` – products, categories, coupons and page text
- `public/images/` – product and banner photos

## Demo behaviour to replace before going live

- There is no backend. Cart, orders, account and addresses are kept in the browser's `localStorage`.
- OTP is always `123456`; payment is simulated.
- Prices, stock and coupons are checked only in the browser. A real API must recheck them.
- Combo packs add the items at their individual prices; the combo price is display only.
- Descriptions, ingredients, shelf life, ratings, family-pack prices and stock are sample content.

## Deploying

Routes use clean URLs, so the host must serve `index.html` for unknown paths.
