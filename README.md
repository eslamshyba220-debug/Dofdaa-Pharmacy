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
   Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the same project.
   `.env.example` is a template only; keep real values in `.env.local` or the
   deployment environment, never in the template.
2. For a new database, run [supabase/schema.sql](./supabase/schema.sql) in the
   Supabase SQL Editor to create the tables.
3. Set `SUPABASE_SERVICE_ROLE_KEY` to the Supabase secret key or legacy service
   role key. Keep it in `.env.local` for local development and in Vercel's
   server-side environment variables for deployments. Keep the variable name
   exactly as shown so it stays out of the frontend bundle.
4. Set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` on the
   server. Run `npm run dev` locally and redeploy after changing Vercel
   environment variables. Customer Google sign-in uses its own Supabase Auth
   configuration.

Hero banners are saved in `public.hero_slides`; uploaded banner images are
stored in the public `dofdaa-media` bucket. Existing banners saved only in a
browser can be imported from the Hero Banners tab after deploying the catalog
API changes and configuring the server-side Supabase variables above.

### Import the previous catalog

Open the dashboard at the same address, in the same browser profile used to
add the products and categories. Select the import button on Products or
Categories. The import saves categories first and keeps existing Supabase rows
when their IDs match. Local data stays in the browser, and a failed import
can be retried. Products whose old category is missing are imported without a
category and can be assigned one in the dashboard.
