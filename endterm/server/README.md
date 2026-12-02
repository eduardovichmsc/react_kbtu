# FrameRent — API

FrameRent is a rental service for photo and video equipment (Almaty / Astana). This folder holds the backend:
NestJS + Prisma + SQLite + JWT. The React client lives in `../client`.

- **Equipment** (primary entity, 239 records): catalog scraped from pixelrental.kz, with server-side search, 8 filters, sorting and pagination.
- **Kits** (secondary entity, full CRUD): a user's saved equipment sets for a type of shoot.
- **Rentals** (business feature): book a kit or individual items for a date range. The server checks availability against overlapping bookings, calculates discounts and the deposit, and runs the status flow `booked → active → returned` (or `cancelled`).
- **Favorites**, **Profile**, **Dashboard**: personal data, available only to the signed-in user.

## Setup

```bash
cd server
npm install
cp .env.example .env        # then set JWT_SECRET
npm run db:setup            # create the SQLite schema and seed 239 items + a demo user
npm run start:dev           # http://localhost:3000/api
```

Client:

```bash
cd client
npm install
cp .env.example .env.local
npm run dev                 # http://localhost:5173
```

The demo account (email and password) is defined in `prisma/seed.ts`. It already has kits, rentals in every status, and favorites.
`npm run db:seed` resets the catalog and the demo user.

Tests: `npm test` (pricing rules in `src/rentals/pricing.spec.ts`).

## Environment variables

| Server (`server/.env`) | Description |
|---|---|
| `DATABASE_URL` | Prisma connection string, `file:./dev.db` for SQLite |
| `JWT_SECRET` | Secret used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `PORT` | API port (default 3000) |
| `CORS_ORIGIN` | Allowed frontend origins, comma-separated |

| Client (`client/.env.local`) | Description |
|---|---|
| `VITE_API_URL` | API base URL, e.g. `http://localhost:3000/api` |

## Data model

See `prisma/schema.prisma` (every field is documented there) and `client/src/types/models.ts`.

```
User 1─* Kit 1─* KitItem *─1 Equipment
User 1─* Rental 1─* RentalItem *─1 Equipment      Rental *─1 Kit (optional)
User 1─* Favorite *─1 Equipment
```

## API

All routes are prefixed with `/api`. 🔒 means the route needs `Authorization: Bearer <token>`.
Errors come back as `{ statusCode, message, error }`, where `message` is a string or an array of validation messages.

### Auth

| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/auth/register` | `{ email, name, password }` (password: 8+ characters, a digit and a special character) | `{ token, user }` |
| POST | `/auth/login` | `{ email, password }` | `{ token, user }` |
| GET 🔒 | `/auth/me` | — | `user` |
| PATCH 🔒 | `/auth/me` | `{ name?, phone? }` | `user` |

### Equipment (public)

`GET /equipment` — list. All parameters are optional:

| Param | Example | Meaning |
|---|---|---|
| `q` | `sony 50mm` | search by title, brand and category (every word must match) |
| `category` | `cameras,lenses` | one or more categories |
| `brand` | `Sony,Sigma` | one or more brands |
| `mount` | `Sony E` | lens mount |
| `condition` | `new,excellent` | condition |
| `city` | `almaty` | `almaty` or `astana` |
| `minPrice` / `maxPrice` | `5000` | price per day, ₸ |
| `minRating` | `4.5` | minimum rating |
| `multiStock` | `true` | only items with more than one unit |
| `sort` | `price` | `popular`, `price`, `rating`, `title` or `newest` |
| `order` | `asc` | `asc` or `desc` |
| `page` / `limit` | `2` / `24` | pagination, `limit` ≤ 48 |

Response: `{ data: Equipment[], meta: { page, limit, total, totalPages } }`

- `GET /equipment/filters` — filter values with counts, plus the price range.
- `GET /equipment/:id` — one item with `similar[]`. Returns 404 for an unknown id.
- `GET /equipment/:id/availability?from=YYYY-MM-DD&to=YYYY-MM-DD` — `{ stock, reserved, available }`.

### Kits 🔒

| Method | Path | Body |
|---|---|---|
| GET | `/kits` | — |
| GET | `/kits/:id` | — |
| POST | `/kits` | `{ name, description?, purpose, items: [{ equipmentId, quantity }] }` |
| PATCH | `/kits/:id` | any subset of the fields above (`items` replaces the whole list) |
| DELETE | `/kits/:id` | — |

`purpose` is one of `interview`, `wedding`, `music_video`, `commercial`, `vlog`, `documentary`, `photo`, `other`.
A user only ever sees their own kits; someone else's id returns 404.

### Rentals 🔒

| Method | Path | Body | What it does |
|---|---|---|---|
| GET | `/rentals?status=booked` | — | the user's rentals |
| POST | `/rentals/quote` | `{ kitId } \| { items }`, `startDate`, `endDate` | price and conflicts preview; nothing is saved |
| POST | `/rentals` | same as quote, plus `notes?` | creates a booking; returns 409 if an item isn't free |
| PATCH | `/rentals/:id` | `{ startDate?, endDate?, notes? }` | reschedules a booking that hasn't been picked up |
| POST | `/rentals/:id/pickup` | — | `booked → active` |
| POST | `/rentals/:id/return` | `{ damageFee?, notes? }` | `active → returned`; the fee can't exceed the deposit |
| POST | `/rentals/:id/cancel` | — | `booked → cancelled` |
| DELETE | `/rentals/:id` | — | removes a returned or cancelled rental from history |

Pricing: `Σ price × quantity × days`, minus 10% from 3 days or 20% from 7 days; booking a whole kit takes another 5% off.
An item is available when `stock − units in overlapping booked/active rentals ≥ requested quantity`.

### Favorites 🔒

- `GET /favorites`
- `POST /favorites/:equipmentId`
- `DELETE /favorites/:equipmentId`
- `POST /favorites/merge` with body `{ ids: number[] }` — moves favorites saved as a guest into the account after login.

### Dashboard 🔒

`GET /dashboard` returns:
- `stats`: total spent, rentals, average check, rental days, discount savings, kit and favorite counts
- breakdowns: by status, spend by category, by month, top equipment, catalog by category

## Data source

`prisma/data/equipment.raw.json` was scraped from pixelrental.kz by `prisma/data/scrape-pixelrental.mjs`: title, price per day, stock label, photo and box contents.
Brand, mount, city, condition, rating and weight are derived from the title or generated deterministically in `prisma/seed.ts`. The deposit equals the approximate market price from `prisma/data/market-prices.json` (estimated by hand, not scraped).
