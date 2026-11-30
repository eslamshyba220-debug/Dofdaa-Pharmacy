<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/c713bb86-5e13-4b56-9f27-231c762e4ce9

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Supabase setup

1. Copy `.env.example` to `.env.local`, then set `VITE_SUPABASE_URL` and the
   Supabase publishable/anon key. Never put the Supabase `service_role` key in
   this frontend project.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor.
3. In Supabase Authentication > Providers, enable Google and add the Google
   OAuth client ID and secret there. The Google OAuth callback URI is
   `https://<project-ref>.supabase.co/auth/v1/callback`.
4. Add `http://localhost:3000/admin` to Supabase Authentication > URL
   Configuration > Redirect URLs. Set the production `/admin` URL there too.
5. Sign in once at `/admin` using the Google account that should administer the
   dashboard. Then replace `YOUR_GOOGLE_ACCOUNT_EMAIL` in the admin-role SQL at
   the end of `supabase/schema.sql` with that account email and run the query.
6. Restart Vite after changing `.env.local`.

The schema creates the catalog, orders, reviews, settings, visits, admin-role
tables, and the public `dofdaa-media` image bucket. The Supabase client in this
project uses only the public publishable/anon key; row-level security restricts
dashboard data and media writes to users assigned the `admin` role.
