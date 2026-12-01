-- Dofdaa Pharmacy Supabase schema
-- Run in Supabase Dashboard > SQL Editor after creating the project.
-- Create the admin account in Supabase Auth, then assign its role with the
-- final INSERT statement at the end of this file.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table if not exists public.brands (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  origin text,
  logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key default gen_random_uuid()::text,
  name jsonb not null default '{"en":"","ar":""}'::jsonb,
  description jsonb not null default '{"en":"","ar":""}'::jsonb,
  cover_image text,
  icon_name text not null default 'Sparkles',
  tint_color text not null default '#527A6B',
  accent_bg text not null default '#EEF4F1',
  bento_span text,
  sub_categories jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  category_id text references public.categories(id) on delete set null,
  sub_category_id text,
  brand_id text references public.brands(id) on delete set null,
  brand_name text not null default '',
  name jsonb not null default '{"en":"","ar":""}'::jsonb,
  short_note jsonb not null default '{"en":"","ar":""}'::jsonb,
  price numeric(12,2) not null default 0 check (price >= 0),
  old_price numeric(12,2) check (old_price is null or old_price >= 0),
  rating numeric(3,2) not null default 0 check (rating >= 0 and rating <= 5),
  review_count integer not null default 0 check (review_count >= 0),
  in_stock boolean not null default true,
  is_new boolean not null default false,
  is_best_seller boolean not null default false,
  is_flash_deal boolean not null default false,
  size text not null default '',
  variants jsonb not null default '[]'::jsonb,
  image_url text,
  gallery jsonb not null default '[]'::jsonb,
  concerns text[] not null default '{}',
  suitable_for jsonb not null default '[]'::jsonb,
  description jsonb not null default '{"en":"","ar":""}'::jsonb,
  how_to_use jsonb not null default '{"en":"","ar":""}'::jsonb,
  ingredients jsonb not null default '{"en":"","ar":""}'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products(category_id);
create index if not exists products_brand_id_idx on public.products(brand_id);
create index if not exists products_active_sort_idx on public.products(is_active, sort_order);

create table if not exists public.hero_slides (
  id text primary key default gen_random_uuid()::text,
  title jsonb not null default '{"en":"","ar":""}'::jsonb,
  subtitle jsonb not null default '{"en":"","ar":""}'::jsonb,
  desktop_image text not null,
  mobile_image text,
  link_category_id text references public.categories(id) on delete set null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('DF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  customer_name text not null,
  phone text not null,
  address text not null,
  payment_method text not null default 'cod' check (payment_method in ('cod', 'card')),
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled')),
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  items jsonb not null default '[]'::jsonb,
  customer_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null default '',
  phone text unique,
  email text,
  address text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_phone_idx on public.orders(phone);
create index if not exists orders_status_idx on public.orders(status);

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text references public.products(id) on delete set null,
  product_name text not null,
  customer_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null check (length(comment) between 2 and 3000),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  customer_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists product_reviews_product_status_idx
  on public.product_reviews(product_id, status, created_at desc);

create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_visits (
  id uuid primary key default gen_random_uuid(),
  visited_on date not null default current_date,
  path text not null default '/',
  session_id text,
  created_at timestamptz not null default now()
);

create index if not exists site_visits_visited_on_idx on public.site_visits(visited_on);

drop trigger if exists brands_set_updated_at on public.brands;
create trigger brands_set_updated_at before update on public.brands
for each row execute function public.set_updated_at();

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at before update on public.categories
for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists hero_slides_set_updated_at on public.hero_slides;
create trigger hero_slides_set_updated_at before update on public.hero_slides
for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at before update on public.customers
for each row execute function public.set_updated_at();

create or replace function public.capture_order_customer()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  matched_customer_id uuid;
begin
  if new.customer_user_id is not null then
    select id into matched_customer_id
    from public.customers
    where auth_user_id = new.customer_user_id
    limit 1
    for update;
  end if;

  if matched_customer_id is not null then
    update public.customers
    set full_name = new.customer_name,
        address = new.address
    where id = matched_customer_id;
  else
    insert into public.customers (auth_user_id, full_name, phone, address)
    values (new.customer_user_id, new.customer_name, new.phone, new.address)
    on conflict do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_capture_customer on public.orders;
create trigger orders_capture_customer after insert on public.orders
for each row execute function public.capture_order_customer();

drop trigger if exists product_reviews_set_updated_at on public.product_reviews;
create trigger product_reviews_set_updated_at before update on public.product_reviews
for each row execute function public.set_updated_at();

drop trigger if exists store_settings_set_updated_at on public.store_settings;
create trigger store_settings_set_updated_at before update on public.store_settings
for each row execute function public.set_updated_at();

alter table public.user_roles enable row level security;
alter table public.brands enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.hero_slides enable row level security;
alter table public.orders enable row level security;
alter table public.customers enable row level security;
alter table public.product_reviews enable row level security;
alter table public.store_settings enable row level security;
alter table public.site_visits enable row level security;

drop policy if exists "Users can read their own role" on public.user_roles;
create policy "Users can read their own role"
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Public can read active brands" on public.brands;
create policy "Public can read active brands"
on public.brands for select to anon, authenticated
using (is_active or (select public.is_admin()));
drop policy if exists "Admins manage brands" on public.brands;
create policy "Admins manage brands"
on public.brands for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories"
on public.categories for select to anon, authenticated
using (is_active or (select public.is_admin()));
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
on public.categories for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
on public.products for select to anon, authenticated
using (is_active or (select public.is_admin()));
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
on public.products for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read active hero slides" on public.hero_slides;
create policy "Public can read active hero slides"
on public.hero_slides for select to anon, authenticated
using (is_active or (select public.is_admin()));
drop policy if exists "Admins manage hero slides" on public.hero_slides;
create policy "Admins manage hero slides"
on public.hero_slides for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Admins read orders" on public.orders;
create policy "Admins read orders"
on public.orders for select to authenticated
using ((select public.is_admin()));
drop policy if exists "Customers read their own orders" on public.orders;
create policy "Customers read their own orders"
on public.orders for select to authenticated
using (customer_user_id = (select auth.uid()));
drop policy if exists "Public can submit orders" on public.orders;
create policy "Public can submit orders"
on public.orders for insert to anon, authenticated
with check (
  status = 'new'
  and total >= 0
  and (customer_user_id is null or customer_user_id = (select auth.uid()))
);
drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders"
on public.orders for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));
drop policy if exists "Admins delete orders" on public.orders;
create policy "Admins delete orders"
on public.orders for delete to authenticated
using ((select public.is_admin()));

drop policy if exists "Customers read their own profile" on public.customers;
create policy "Customers read their own profile"
on public.customers for select to authenticated
using (auth_user_id = (select auth.uid()));
drop policy if exists "Admins manage customers" on public.customers;
create policy "Admins manage customers"
on public.customers for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read approved reviews" on public.product_reviews;
create policy "Public can read approved reviews"
on public.product_reviews for select to anon, authenticated
using (status = 'approved' or (select public.is_admin()));
drop policy if exists "Public can submit pending reviews" on public.product_reviews;
create policy "Public can submit pending reviews"
on public.product_reviews for insert to anon, authenticated
with check (
  status = 'pending'
  and (customer_user_id is null or customer_user_id = (select auth.uid()))
);
drop policy if exists "Admins manage reviews" on public.product_reviews;
create policy "Admins manage reviews"
on public.product_reviews for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
on public.store_settings for select to anon, authenticated
using (key in ('contact', 'delivery') or (select public.is_admin()));
drop policy if exists "Admins manage store settings" on public.store_settings;
create policy "Admins manage store settings"
on public.store_settings for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Public can record visits" on public.site_visits;
create policy "Public can record visits"
on public.site_visits for insert to anon, authenticated
with check (visited_on = current_date);
drop policy if exists "Admins read visits" on public.site_visits;
create policy "Admins read visits"
on public.site_visits for select to authenticated
using ((select public.is_admin()));

grant select on public.brands, public.categories, public.products, public.hero_slides,
  public.product_reviews, public.store_settings to anon, authenticated;
grant insert on public.orders, public.product_reviews, public.site_visits to anon, authenticated;
grant select, insert, update, delete on public.user_roles, public.brands, public.categories,
  public.products, public.hero_slides, public.orders, public.product_reviews,
  public.store_settings, public.site_visits, public.customers to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'dofdaa-media',
  'dofdaa-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view Dofdaa media" on storage.objects;
create policy "Public can view Dofdaa media"
on storage.objects for select to anon, authenticated
using (bucket_id = 'dofdaa-media');

drop policy if exists "Admins upload Dofdaa media" on storage.objects;
create policy "Admins upload Dofdaa media"
on storage.objects for insert to authenticated
with check (bucket_id = 'dofdaa-media' and (select public.is_admin()));

drop policy if exists "Admins update Dofdaa media" on storage.objects;
create policy "Admins update Dofdaa media"
on storage.objects for update to authenticated
using (bucket_id = 'dofdaa-media' and (select public.is_admin()))
with check (bucket_id = 'dofdaa-media' and (select public.is_admin()));

drop policy if exists "Admins delete Dofdaa media" on storage.objects;
create policy "Admins delete Dofdaa media"
on storage.objects for delete to authenticated
using (bucket_id = 'dofdaa-media' and (select public.is_admin()));

-- ADMIN SETUP:
-- 1) Create the admin email/password user in Supabase Auth.
-- 2) Replace the email below with that exact email, then run:
--
-- insert into public.user_roles (user_id, role)
-- select id, 'admin'
-- from auth.users
-- where lower(email) = lower('YOUR_GOOGLE_ACCOUNT_EMAIL')
-- on conflict (user_id) do update set role = excluded.role;
