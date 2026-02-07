# Implementation Steps

## 1) Folder structure
- `app/`: App Router pages, layouts, and route handlers.
- `lib/`: Supabase, Stripe, Resend clients and domain services.
- `hooks/`: Client hooks (e.g., `useAuth`).
- `types/`: Manual Supabase Database types.
- `supabase/`: SQL schema and policies.
- `styles/`: Global CSS.
- `docs/`: Deployment and architecture notes.

## 2) Database SQL
- Schema and policies live in `supabase/schema.sql`.
- Includes tables, indexes, constraints, and RLS policies.

## 3) Types
- Manual Database typings live in `types/supabase.ts`.
- Use `Database['public']['Tables']['products']['Row']` for fully typed helpers.

## 4) Supabase client
- Browser client: `lib/supabase/client.ts`.
- Server client with Next.js 14 cookies: `lib/supabase/server.ts`.

## 5) Auth
- Auth routes: `app/api/auth/login/route.ts`, `app/api/auth/register/route.ts`.
- Auto profile creation via SQL trigger (`handle_new_user`) plus route insert fallback.
- Client auth state via `hooks/useAuth.ts`.

## 6) Products
- Listing: `app/products/page.tsx`.
- Details: `app/products/[slug]/page.tsx`.
- Admin CRUD: `app/admin/products/page.tsx` + `app/api/admin/products/route.ts`.

## 7) Cart
- Cart view: `app/cart/page.tsx`.
- Mutations: `app/api/cart/route.ts`.
- Services: `lib/services/cart.ts`.

## 8) Orders
- Checkout creates orders: `app/api/checkout/route.ts`.
- Admin view: `app/admin/orders/page.tsx`.
- Services: `lib/services/orders.ts`.

## 9) Stripe
- Client: `lib/stripe.ts`.
- Checkout session creation: `app/api/checkout/route.ts`.
- Webhook confirmation: `app/api/webhooks/stripe/route.ts`.

## 10) Emails
- Resend client + helpers: `lib/email.ts`.
- Triggered in Stripe webhook handler.

## 11) Middleware
- `middleware.ts` protects `/admin/*` and `/dashboard/*`.

## 12) Deployment checklist
See `docs/DEPLOYMENT_CHECKLIST.md`.
