# ZITU — Zero Investment Transparent Users

**ZITU is a dynamic, security-first regional B2B/B2C platform** that connects local businesses, service providers, wholesalers, enterprises, delivery partners, and customers in one real-time ecosystem (feed + marketplace + bidding).

## What’s implemented (hackathon-ready MVP)

- **Premium futuristic UI**: glassmorphism tokens, neon accents, 3D hero (React Three Fiber)
- **Role-based signup**: customer vs business/delivery (different fields & flow)
- **Security-first auth (platform-controlled)**:
  - Argon2 password hashing
  - JWT access token + refresh token rotation
  - Server-side sessions (refresh token hashes)
  - Account lockout after repeated failed logins
  - Protected routes middleware (`/dashboard`, `/business`, `/admin`)
- **Dynamic modules**
  - Feed read + post composer (`/feed`)
  - Marketplace explore (`/explore`)
  - Auction list + bidding (`/auctions`)
- **Supabase PostgreSQL schema**: `supabase/migrations/001_init.sql` (RLS enabled everywhere)

## Critical security note (rotate keys)

You posted a Supabase API key in chat. **Rotate it immediately** in Supabase Dashboard:
- **Project Settings → API → “Rotate” keys**

Never paste keys into code. Use environment variables.

## Setup

### 1) Create tables in Supabase

Open **Supabase Dashboard → SQL Editor**, paste and run:

- `supabase/migrations/001_init.sql`

This creates all core tables and **enables RLS everywhere** (recommended). The app is designed so **database access happens through the server** using the service role key.

### 2) Configure environment variables

Create `.env.local` in the project root (copy from `.env.example`) and fill:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (optional for future client reads)
- **`SUPABASE_SERVICE_ROLE_KEY`** (required for server writes + reads in this MVP)
- `AUTH_JWT_SECRET` (32+ chars)
- `AUTH_REFRESH_SECRET` (32+ chars)

### 3) Run locally

```bash
npm run dev
```

Open `http://localhost:3000`.

## How data updates “instantly”

This MVP uses polling on `/feed` and `/auctions` (every few seconds). After you enable Supabase Realtime on tables, you can replace polling with live subscriptions for judge-impressive “instant” updates.

## Next steps (production hardening)

- Email verification + OTP flows + password reset tokens
- Signed uploads for business documents + malware scanning hooks
- Stripe + Razorpay integration with webhook verification + invoices
- Realtime subscriptions for feed/bids/chat
- Fine-grained RBAC & admin tools (audit log UI)

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
