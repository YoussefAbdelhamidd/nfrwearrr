# NFR Wear

Next.js storefront for **NFR** — From Kemet to the Streets. Built from the NFR Complete Implementation Kit (desktop/mobile references, tokens, and assets).

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Routes

| Path | Page |
|------|------|
| `/` | Home |
| `/shop`, `/collections` | Catalog + filters |
| `/product/[slug]` | Product detail + cart |
| `/about` | Brand story |
| `/journal`, `/journal/[slug]` | Editorial |
| `/contact` | Contact form + FAQ |
| `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/reset-success` | Auth UI |
| `/privacy`, `/terms`, `/shipping` | Legal placeholders |

## Notes

- Runtime art lives under `public/nfr/`. Design references are in `kit-refs/` (gitignored from deploy intent).
- Prices, materials, shipping, socials, and etymology are **provisional** until verified business data is supplied.
- Auth and contact forms validate client-side only — no identity/payment backend is wired yet.
- Checkout is intentionally disabled until payment is configured.
