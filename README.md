# Biply.tn

Biply is a Tunisian digital buzzer and queue manager for restaurants and other service businesses. This repository contains the working MVP: marketing site, interactive local demo, Supabase-backed tenant workspace, kitchen board, customer ticket, ready-order screen, SQL migrations, and deployment setup.

## Run the demo locally

Requirements: Node.js 20.9 or newer and pnpm 11.

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`. Without Supabase variables, the dashboard, kitchen, TV, and sample customer tickets use a local browser demo. Changes synchronize between those views on the same device. The language switcher offers French, English, standard Arabic (RTL), and Tunisian Arabic (تونسي, RTL).

## Enable Supabase

1. Install the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) and start Docker Desktop.
2. Start the local Supabase stack. On first launch, the CLI applies the migrations and loads `supabase/seed.sql`:

   ```bash
   supabase start
   ```

   If the local stack already contains data, apply pending migrations with `supabase migration up --local`. Use `supabase db reset` only to recreate a disposable local database.

3. Copy `.env.example` to `.env.local`, then set the URL and anon key printed by `supabase status`:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<local-anon-key>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

4. Run `pnpm dev` again. Sign-up creates a tenant, owner membership, first establishment, and trial subscription through the database auth trigger. Each account only reads its own tenant data through RLS.

Seed account for the local database only:

- Email: `demo@biply.tn`
- Password: `BiplyDemo!2026`

Do not use these credentials in a deployed environment. Hosted Supabase projects can receive the same migrations with `supabase link` and `supabase db push`; seed data is for local development.

## MVP routes

- `/` — Multilingual landing page, interactive product preview, and indicative TND example pricing.
- `/signup`, `/login` — Supabase Auth forms and first-workspace setup.
- `/cashier` — touch-friendly catalog, basket and TND total. Saves orders and opens a printable QR ticket. Owners and managers can add and edit catalog items here.
- `/dashboard` — manual order entry, QR creation, queue filters, and status actions.
- `/kitchen` — waiting, in-preparation, and ready lanes; live Supabase Realtime events when configured.
- `/screen` — ready-order TV view.
- `/ticket/[code]?key=…` — customer buzzer page without customer registration.
- `/settings/team`, `/settings/locations`, `/settings/billing`, `/analytics`, `/admin` — tenant team and location tools, subscription summary, queue analytics, and platform admin view.

The public ticket key is generated from 256 random bits, shown in the returned QR link once, and stored as a SHA-256 hash. The public database function returns only the matching ticket code and status timestamps. It does not return the customer name, order, amount, or stored key. Public ticket pages poll that narrow function every five seconds; kitchen and staff views use Realtime.

The anonymous ticket-status lookup has no distributed rate limit in this MVP. Add a rate-limit service or gateway rule before production traffic; the random ticket key makes guessing impractical, but does not stop request-volume abuse.

Sound is played in the open customer page after an explicit user gesture. Browser notifications are requested by the customer and work while the page is active. Background web push needs a VAPID sender and is outside this MVP. The included service worker caches fingerprinted static assets only and never caches pages or API responses containing customer data.

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:db       # Supabase CLI + Docker required
```

The SQL RLS suite is in `supabase/tests/database/rls.sql`. Unit tests cover queue state progression, TND formatting, and API validation. Tests that need a real Supabase project require the CLI and Docker.

## Deploy

The included `vercel.json` builds the Next.js app. Add the three public Supabase/site variables from `.env.example` in Vercel. Keep any `SUPABASE_SERVICE_ROLE_KEY` server-only; the current MVP does not need it. Apply the checked-in migrations to the target Supabase project before deploying the web app, and configure Supabase Auth's production site URL and redirect allowlist to match the deployed host.

Staff invitation links and multi-location setup are implemented against Supabase; the invitation owner still shares the link manually because email delivery is not connected. Payment collection, legal terms, and outbound background push are not wired to production services yet. The SaaS admin view requires a trusted operator to set `profiles.is_platform_admin` directly in Supabase. Landing prices are explicitly illustrative and are not a checkout offer.
