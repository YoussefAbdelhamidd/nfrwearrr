# NFR Wear

Next.js storefront for **NFR**. Catalog, journal, collections, cart, and checkout read the Laravel API. Accounts use phone + password. Admins sign in with email + password.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Laravel catalog base, including `/api/v1`. Example: `http://127.0.0.1:8000/api/v1` |

Auth and admin calls are derived from that value by removing the `/v1` suffix:

- `POST /api/register` `{ phone, password, password_confirmation, name? }`
- `POST /api/login` phone + password for customers, email + password for admins
- `POST /api/logout` and `GET /api/user` with `Authorization: Bearer`
- `GET/POST /api/admin/products`, `PATCH/DELETE /api/admin/products/{id}`

Catalog, cart, checkout, journal, collections, contact, and order tracking stay on `/api/v1/...`.

Do not put passwords or tokens in the repo. The app never ships a built-in admin password.

## Auth storage

The Sanctum plain-text token is stored in an **httpOnly, SameSite=Lax** cookie named `nfr_token` on this Next.js origin. Server actions and server components read that cookie and send `Authorization: Bearer <token>` to Laravel.

`src/lib/api.ts` does **not** set `credentials: "include"` and does **not** call `/sanctum/csrf-cookie`. Bearer tokens keep Sanctum from applying the SPA CSRF check to requests that come from Vercel.

The guest bag is still keyed by Laravel's `nfr_guest_token`. Checkout stores that value in an httpOnly cookie on this origin and forwards only that cookie from the server. The browser never sends its cookie jar to Laravel.

## Routes

| Path | Page |
| --- | --- |
| `/` | Home, with featured products and prices from the API |
| `/shop` | Catalog |
| `/collections` | Collections from the API |
| `/product/[slug]` | Product detail. Add to cart stores the variant id |
| `/journal`, `/journal/[slug]` | Journal from the API |
| `/login`, `/signup` | Phone + password |
| `/admin/login` | Admin email + password |
| `/admin` | Admin product list, create, edit, delete. Requires `role=admin` |
| `/track` | Order tracking |
| `/contact` | Contact form |

Checkout runs from the bag drawer (cash on delivery or InstaPay). A successful order clears the local bag. Retrying the same attempt updates existing cart lines to an absolute quantity and reuses one idempotency key, so a failed submit does not double the quantity.

## Vercel

Set `NEXT_PUBLIC_API_URL` in the Vercel project to the public Laravel origin plus `/api/v1`, then redeploy. The value is read when the app is built, including image hosts under `/storage`.

The Next.js server must be able to reach that API. Browser code talks to Next.js server actions, not directly to Laravel, so the storefront does not depend on cross-origin cookies or a CSRF token.

Product images served from Laravel `/storage` need the API hostname allowed in `images.remotePatterns` (derived from `NEXT_PUBLIC_API_URL` at build time).

## Scripts

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Password reset screens are still visual only. They are not connected to an API.
