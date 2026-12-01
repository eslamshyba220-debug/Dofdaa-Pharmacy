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

1. Copy `.env.example` to `.env.local` if you are setting up a new checkout.
   Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project URL and
   publishable (or anon) key. These are the only Supabase frontend variables;
   never add a service-role key to the app or its environment.
2. Run [supabase/schema.sql](./supabase/schema.sql) in the Supabase SQL Editor
   for a new or existing database. It creates the data tables and policies,
   including the CRM customers table and order trigger, and configures the
   public `dofdaa-media` bucket. Deploying the app does not run this SQL
   automatically; apply it manually before using the dashboard.
3. Create the administrator in Supabase Authentication with an email and
   password. Then run the role assignment below after replacing the email:

   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'admin'
   from auth.users
   where lower(email) = lower('admin@example.com')
   on conflict (user_id) do update set role = excluded.role;
   ```

4. Configure the same two frontend variables in Vercel and redeploy. Sign in
   at `/admin` using the administrator email and password. Supabase Auth plus
   `user_roles.role = 'admin'` controls dashboard access; RLS enforces admin
   permissions for database writes and media uploads.
5. Customer-facing Google sign-in is separate and requires Google OAuth to be
   enabled in Supabase Authentication.

Products, categories, brands, hero banners, settings, orders, reviews,
customers, and visits use Supabase; failed reads and writes are surfaced
instead of being stored as browser-only records. The shopping cart and
wishlist remain browser-local customer preferences. Previously saved
browser-only business records are not imported automatically; add them again
through `/admin`.
Uploaded brand, category, product, and banner images are stored in the
`dofdaa-media` bucket, while each form also accepts an image URL.
