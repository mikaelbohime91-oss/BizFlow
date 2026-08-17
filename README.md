# BizFlow

A modular business management platform for modern small businesses. Premium, dark-first SaaS interface built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Features (V1)

- **Authentication** — Sign up, log in, password reset via Supabase Auth
- **Onboarding** — Polished 3-step business setup flow
- **Dashboard** — KPI cards, revenue analytics, recent sales, top products
- **Customers** — Full CRUD with search, filters, and detail panel
- **Products** — Full CRUD with category filtering and product cards
- **Sales** — Transaction history with date/payment/status filters
- **New Sale** — POS-style interface with product picker, cart, and checkout
- **Business Settings** — Edit business profile, currency, and country
- **Subscription** — Plan showcase (Pro/Enterprise preview)
- **Profile** — Manage personal information

Demo data is seeded automatically for new workspaces so the dashboard looks alive from the first login.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 13 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Icons | Lucide React |
| Charts | Recharts |
| Backend | Supabase (Auth + PostgreSQL) |

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project (or use the pre-provisioned one)

### Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

The following are pre-populated in `.env` for this project. If setting up your own Supabase project, add them to a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Note:** Only the public anon key is needed on the frontend. Never expose the service role key in client code.

## Database Setup

The database schema is applied automatically via the Supabase MCP migration tool. The migration file is at:

```
supabase/migrations/20260817112643_bizflow_schema.sql
```

### Schema Overview

```
profiles        → User profile info (1:1 with auth.users)
businesses      → Business profile (1:1 per user, owner_id)
customers       → Customer records (belongs to a business)
products        → Product catalog (belongs to a business)
sales           → Sales transactions (belongs to a business, optional customer)
sale_items      → Line items for each sale (belongs to a sale)
```

### Relationships

```
auth.users 1──1 profiles
auth.users 1──1 businesses
businesses 1──∞ customers
businesses 1──∞ products
businesses 1──∞ sales
customers  1──∞ sales
sales      1──∞ sale_items
products   1──∞ sale_items
```

### Row Level Security (RLS)

Every table has RLS enabled. Users can only access data belonging to their own business:

- `profiles` and `businesses` are scoped by `owner_id = auth.uid()`
- `customers`, `products`, and `sales` are scoped through their `business_id` → `businesses.owner_id`
- `sale_items` are scoped through their `sale_id` → `sales.business_id` → `businesses.owner_id`

Each table has 4 policies (SELECT, INSERT, UPDATE, DELETE) scoped to `authenticated`.

## Architecture

```
app/
  (auth)/              → Auth pages (login, signup, forgot-password)
  (app)/               → Authenticated app (dashboard, customers, products, sales, settings)
  onboarding/          → First-time business setup
  layout.tsx           → Root layout with AuthProvider + Toaster
components/
  app/                 → App-specific components (sidebar, header, modals, charts)
  providers/           → Context providers (auth, demo data seeder)
  ui/                  → shadcn/ui primitives
hooks/
  use-business-data.ts → Shared data hook for the authenticated app
lib/
  supabase/client.ts   → Supabase client singleton
  types.ts             → TypeScript domain types
  format.ts            → Currency/date formatting utilities
```

## Building for Production

```bash
npm run build
npm start
```

## License

This is a demo project for evaluation purposes.
