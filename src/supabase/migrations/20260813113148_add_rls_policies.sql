-- ============================================================
-- ENABLE RLS
-- ============================================================

alter table public.profiles enable row level security;
alter table public.pros enable row level security;
alter table public.customers enable row level security;
alter table public.service_categories enable row level security;
alter table public.pro_services enable row level security;
alter table public.pro_portfolio_images enable row level security;


-- ============================================================
-- PROFILES
-- Users can view and update their own profile.
-- ============================================================

drop policy if exists "users_view_own_profile"
on public.profiles;

create policy "users_view_own_profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);


drop policy if exists "users_update_own_profile"
on public.profiles;

create policy "users_update_own_profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);


-- ============================================================
-- PROS
-- Authenticated users can discover pros.
-- A pro can update only their own row.
-- ============================================================

drop policy if exists "authenticated_view_pros"
on public.pros;

create policy "authenticated_view_pros"
on public.pros
for select
to authenticated
using (true);


drop policy if exists "pros_update_own_profile"
on public.pros;

create policy "pros_update_own_profile"
on public.pros
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);


-- ============================================================
-- CUSTOMERS
-- A customer can view and update only their own row.
-- ============================================================

drop policy if exists "customers_view_own_profile"
on public.customers;

create policy "customers_view_own_profile"
on public.customers
for select
to authenticated
using (auth.uid() = id);


drop policy if exists "customers_update_own_profile"
on public.customers;

create policy "customers_update_own_profile"
on public.customers
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);


-- ============================================================
-- SERVICE CATEGORIES
-- Authenticated users can view active categories.
-- ============================================================

drop policy if exists "authenticated_view_active_categories"
on public.service_categories;

create policy "authenticated_view_active_categories"
on public.service_categories
for select
to authenticated
using (active = true);


-- ============================================================
-- PRO SERVICES
-- Authenticated users can view services.
-- Pros can add/remove their own services.
-- ============================================================

drop policy if exists "authenticated_view_pro_services"
on public.pro_services;

create policy "authenticated_view_pro_services"
on public.pro_services
for select
to authenticated
using (true);


drop policy if exists "pros_insert_own_services"
on public.pro_services;

create policy "pros_insert_own_services"
on public.pro_services
for insert
to authenticated
with check (auth.uid() = pro_id);


drop policy if exists "pros_delete_own_services"
on public.pro_services;

create policy "pros_delete_own_services"
on public.pro_services
for delete
to authenticated
using (auth.uid() = pro_id);


-- ============================================================
-- PRO PORTFOLIO IMAGES
-- Authenticated users can view portfolio images.
-- Pros can manage only their own images.
-- ============================================================

drop policy if exists "authenticated_view_pro_portfolio"
on public.pro_portfolio_images;

create policy "authenticated_view_pro_portfolio"
on public.pro_portfolio_images
for select
to authenticated
using (true);


drop policy if exists "pros_insert_own_portfolio"
on public.pro_portfolio_images;

create policy "pros_insert_own_portfolio"
on public.pro_portfolio_images
for insert
to authenticated
with check (auth.uid() = pro_id);


drop policy if exists "pros_update_own_portfolio"
on public.pro_portfolio_images;

create policy "pros_update_own_portfolio"
on public.pro_portfolio_images
for update
to authenticated
using (auth.uid() = pro_id)
with check (auth.uid() = pro_id);


drop policy if exists "pros_delete_own_portfolio"
on public.pro_portfolio_images;

create policy "pros_delete_own_portfolio"
on public.pro_portfolio_images
for delete
to authenticated
using (auth.uid() = pro_id);