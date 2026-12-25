# Bechedaw.com — Community Buy & Sell Marketplace (Client)

## Project Name
**Bechedaw.com** — a full-stack, role-based community marketplace for buying
and selling pre-owned goods.

## Purpose
Bechedaw.com lets community members sell items they no longer need and buy
affordable second-hand products from **verified sellers**. Every seller and
listing is moderated by an admin, payments run securely through Stripe, and
an AI shopping assistant helps buyers find the right item. The platform has
three roles — **admin**, **seller** and **user (buyer)** — each with its own
dashboard.

## Live URL
- Client (Vercel): `https://<your-client-deployment>.vercel.app` *(replace after deployment)*
- Server API: `https://<your-server-deployment>/api/v1` *(replace after deployment)*

## Key Features
- **Public marketplace** — hero, featured listings, popular categories,
  How It Works, Why Choose, real buyer testimonials, CTA (Framer Motion animations)
- **Browse with filters** — search, category, price range, condition,
  location, sorting (price / newest / popularity) and pagination
- **Listing details** — image gallery, seller card with rating, reviews,
  wishlist toggle, Buy Now with shipping-address checkout (Stripe)
- **AI shopping assistant** — floating chat widget that recommends real listings
- **Role-based dashboards**
  - *User:* overview analytics, orders with timeline + printable receipt,
    mark delivered, review sellers, wishlist, become-a-seller application, profile
  - *Seller:* overview analytics, listing CRUD with Cloudinary image upload,
    sales with ship action, purchases, business profile
    (pending/rejected sellers see a status page)
  - *Admin:* overview with charts (monthly trend, order status, popular
    categories), user ban/promote, seller approve/reject/ban, seller
    applications, listing moderation + featuring, category CRUD,
    orders with refund, transactions, review moderation
- **Notifications** with unread badge, wishlist, checkout success/cancel
  pages with Stripe session verification
- Fully responsive (mobile drawer navigation), loading skeletons, empty
  states, toast feedback and confirmation modals throughout

## Test Credentials
> Replace the placeholders with the real test accounts before submission.
> Do not commit real production passwords.

| Role   | Email                    | Password              |
|--------|--------------------------|-----------------------|
| Admin  | `admin@bechedaw.com`     | `<admin-password>`    |
| Seller | `seller@bechedaw.com`    | `<seller-password>`   |
| User   | `user@bechedaw.com`      | `<user-password>`     |

## Tech Stack & NPM Packages
- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4, DaisyUI 5 (custom "bechedaw" theme — brick
  `#9A3412`, cream `#FFF7ED`, teal accent, Hind Siliguri font)
- **Auth:** BetterAuth (`better-auth`, `@better-auth/mongo-adapter`) with
  JWT plugin; Express server verifies tokens via JWKS
- **Database driver:** `mongodb` (BetterAuth adapter)
- **UI/UX:** `framer-motion` (animations), `recharts` (dashboard charts),
  `lucide-react` (icons), `react-hot-toast` (toasts)
- **Payments:** Stripe Checkout (via server API)
- **Images:** Cloudinary unsigned upload (with image-URL fallback)
- **AI:** Gemini-powered assistant (via server API)

## Getting Started (Local Setup)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in the values:
   ```bash
   cp .env.example .env.local
   ```
   - `NEXT_PUBLIC_API_URL` — Express server base URL (default `http://localhost:5000/api/v1`)
   - `NEXT_PUBLIC_BETTER_AUTH_URL` / `BETTER_AUTH_URL` — this client URL (default `http://localhost:3000`)
   - `BETTER_AUTH_SECRET` — long random secret (**must match the server**)
   - `MONGODB_URI` — MongoDB connection string (**same database as the server**)
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` — for listing image uploads
   - `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` — used by the admin seed script
3. Make sure the **server** is running (see the server repository README).
4. Create the admin account (once):
   ```bash
   npm run seed:admin
   ```
5. Start the dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

## Scripts
- `npm run dev` — development server
- `npm run build` — production build
- `npm start` — production server
- `npm run typecheck` — TypeScript check
- `npm run lint` — ESLint
- `npm run seed:admin` — create/verify the admin account

## Deployment (Vercel)
1. Push this client to GitHub and import the repository into Vercel.
2. Framework preset: **Next.js** (auto-detected). Root directory: this folder.
3. Add the environment variables in Vercel → Project → Settings →
   Environment Variables (same names as `.env.example`):
   - `NEXT_PUBLIC_API_URL` → deployed server URL, e.g. `https://<server>/api/v1`
   - `NEXT_PUBLIC_BETTER_AUTH_URL` and `BETTER_AUTH_URL` → deployed client URL
   - `BETTER_AUTH_SECRET` → same secret as the server
   - `MONGODB_URI` → same MongoDB database as the server
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
4. Deploy, then update the **Live URL** section above and the server's
   `CLIENT_URL`/CORS + BetterAuth trusted origins with the deployed URL.
5. Run `npm run seed:admin` once against the production database
   (locally with production env values) if the admin account does not exist yet.

## Project Structure
```
src/
  app/            # App Router pages (public, checkout, dashboards)
  components/     # Navbar, Footer, ListingCard, dashboard shell, charts, AI widget…
  lib/            # auth (BetterAuth), API helper, types, hooks
scripts/          # seed-admin script
```
