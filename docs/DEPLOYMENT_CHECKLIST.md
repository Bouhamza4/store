# Deployment Checklist (Vercel)

## Environment variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_URL`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY`
- `ADMIN_EMAIL`

## Supabase setup
- Run `supabase/schema.sql` in the Supabase SQL editor.
- Set an admin user by updating `auth.users.app_metadata.role = 'admin'` and `profiles.role = 'admin'`.
- Enable email/password auth.

## Stripe setup
- Configure webhook endpoint: `/api/webhooks/stripe`.
- Subscribe to `checkout.session.completed`.

## Resend setup
- Verify sender domain for `orders@storefront.local` or update the sender.

## Vercel
- Set Node.js version to 18+.
- Add environment variables in project settings.
- Build command: `next build`.
