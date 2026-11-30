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
3. If you use Google sign-in for customer accounts, enable the Google provider
   in Supabase Authentication and configure its OAuth client there. Google
   sign-in for customers is separate from dashboard access.
4. Configure `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` as
   server-side environment variables in Vercel. For local testing, run the app
   with `vercel dev` and keep these variables in `.env.local`. Never use the
   `VITE_` prefix for admin credentials; Vite embeds those variables in the
   public frontend bundle.
5. Redeploy after changing Vercel environment variables. Admin login uses an
   HttpOnly, SameSite cookie and does not use Google OAuth.

The schema creates the catalog, orders, reviews, settings, visits, admin-role
tables, and the public `dofdaa-media` image bucket. The Supabase client in this
project uses only the public publishable/anon key. Admin dashboard sign-in is
handled separately by the server-side Vercel function.
