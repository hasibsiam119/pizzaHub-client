# PizzaHub — Client

PizzaHub is a pizza marketplace where customers order pizzas, vendors manage their menu and orders, and admins review users, menu submissions and payments. This repository is the Next.js client application.

## Live Website

[<LIVE_URL>](https://pizza-hub-by-hasib.vercel.app/)

## Repositories

- Client: [<CLIENT_REPO_URL>](https://github.com/hasibsiam119/pizzaHub-client)
- Server: [<SERVER_REPO_URL>](https://github.com/hasibsiam119/PizzaHub-server)

## Features

### Public

- Landing page with hero, pizza categories, featured menu, "Why choose us" and "How it works" sections.
- Browse menu with search, category and location filters, and price sorting.
- Menu item details page with an image gallery (cover image plus extra photos) and vendor information.
- Sign up as a customer or vendor, and sign in with email/password or Google.
- Responsive layout with light and dark themes.
- Guests are redirected to the sign-in page when they open protected pages.

### Customer

- Place an order with a delivery date and delivery address.
- "My Orders" page with order statuses, order details and cancellation of pending orders.
- Dashboard overview with order stat cards and a bar chart.
- Profile settings to update name and profile photo.
- Cart icon badge showing the number of pending orders.

### Vendor

- Dashboard overview with menu and order stats, current plan and a bar chart.
- Add menu items with a cover image and up to 3 extra images.
- Edit menu items, toggle availability, delete items and resubmit edits for review.
- View customer orders and accept or reject pending orders.
- Free and Premium subscription page with Stripe checkout (Free allows up to 3 active menu items).
- Profile settings to update name and profile photo.

### Admin

- Dashboard overview with totals for users, vendors, customers, menu items, pending items and transactions, plus a bar chart.
- Manage users: search and filter, view details, block and unblock accounts.
- Manage menu items: search and filter, approve or reject submissions and delete items.
- View Stripe transactions with payment status, amount and vendor details.
- Profile settings to update name and profile photo.

## Tech Stack

### Client

| Package | Purpose |
| --- | --- |
| `next` | React framework with App Router, routing and rendering |
| `react`, `react-dom` | UI library and DOM renderer |
| `better-auth` | Authentication (email/password, Google, sessions) |
| `@better-auth/mongo-adapter` | Stores Better Auth data in MongoDB |
| `mongodb` | MongoDB driver used by the auth setup |
| `@stripe/stripe-js` | Stripe.js helpers for the browser |
| `stripe` | Stripe server SDK for Premium plan checkout |
| `@base-ui/react` | Accessible UI primitives used by the components |
| `shadcn` | shadcn component styles and CLI |
| `class-variance-authority` | Variant-based component styling |
| `cn` | Utility for merging class names in UI components |
| `lucide-react` | Icon set used across the app |
| `framer-motion` | Animations and transitions |
| `next-themes` | Light and dark theme switching |
| `sonner` | Toast notifications |
| `recharts` | Charts on the dashboard overview |
| `tw-animate-css` | Tailwind animation utilities |

Dev packages:

| Package | Purpose |
| --- | --- |
| `typescript` | Type checking and TypeScript support |
| `eslint`, `eslint-config-next` | Linting with Next.js rules |
| `prettier`, `prettier-plugin-tailwindcss` | Code formatting and Tailwind class sorting |
| `tailwindcss`, `@tailwindcss/postcss` | Utility-first CSS and PostCSS setup |
| `@types/node`, `@types/react`, `@types/react-dom` | TypeScript type definitions |

### Server

| Package | Purpose |
| --- | --- |
| `express` | HTTP server and API routes |
| `cors` | Allows requests from the client app |
| `dotenv` | Loads environment variables from `.env` |
| `mongodb` | MongoDB database driver |
| `jose` | JWT signing and verification |
| `stripe` | Stripe payments and Premium plan checkout |

## Installation

### Client

```bash
git clone <CLIENT_REPO_URL>
cd pizza-hub-client
npm install
```

### Server

```bash
git clone <SERVER_REPO_URL>
cd <server-folder>
npm install
```

## Run Locally

1. Create the environment files listed below for both repos.
2. Start the server using the dev script from the server `package.json` (usually `npm run dev`).
3. Start the client:

```bash
npm run dev
```

4. Open `http://localhost:3000` in your browser.

Make sure `NEXT_PUBLIC_API_URL` in the client points to the running server URL.

Other client scripts:

```bash
npm run build      # production build
npm run start      # run the production build
npm run lint       # lint the code
npm run typecheck  # TypeScript check
npm run format     # format with Prettier
```

## Environment Variables

Create these files locally. Never commit real values or secrets.

### Client (`.env.local`)

```bash
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_BASE_URL=
NEXT_PUBLIC_IMGBB_API_KEY=
STRIPE_SECRET_KEY=
BETTER_AUTH_DB_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

### Server (`.env`)

```bash
PORT=
STRIPE_SECRET_KEY=
BETTER_AUTH_DB_URL=
CLIENT_URL=
```
