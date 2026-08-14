-- ============================================================
-- PROFILES
-- Common information for every authenticated user
-- ============================================================

create table public.profiles (
  id uuid primary key
    references auth.users(id) on delete cascade,

  role text not null
    check (role in ('pro', 'customer')),

  full_name text,
  phone text,
  avatar_url text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- ============================================================
-- PROS
-- Professional / Trader information
-- ============================================================

create table public.pros (
  id uuid primary key
    references public.profiles(id) on delete cascade,

  business_name text,
  bio text,

  business_phone text,
  website text,

  years_experience integer
    check (
      years_experience is null
      or years_experience >= 0
    ),

  city text,
  postcode text,
  latitude double precision,
  longitude double precision,

  verified boolean not null default false,

  profile_complete boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- ============================================================
-- CUSTOMERS
-- Can represent homeowners, tenants, landlords, etc.
-- ============================================================

create table public.customers (
  id uuid primary key
    references public.profiles(id) on delete cascade,

  customer_type text not null default 'homeowner'
    check (
      customer_type in (
        'homeowner',
        'tenant',
        'landlord',
        'other'
      )
    ),

  address_line1 text,
  address_line2 text,
  city text,
  postcode text,

  latitude double precision,
  longitude double precision,

  profile_complete boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- ============================================================
-- SERVICE CATEGORIES
-- ============================================================

create table public.service_categories (
  id uuid primary key default gen_random_uuid(),

  name text not null unique,
  slug text not null unique,

  description text,
  icon text,

  active boolean not null default true,

  created_at timestamptz not null default now()
);


-- ============================================================
-- PRO SERVICES
-- A pro can offer multiple service categories.
-- ============================================================

create table public.pro_services (
  pro_id uuid not null
    references public.pros(id) on delete cascade,

  service_category_id uuid not null
    references public.service_categories(id) on delete cascade,

  created_at timestamptz not null default now(),

  primary key (pro_id, service_category_id)
);


-- ============================================================
-- PRO PORTFOLIO IMAGES
-- Actual files will live in Supabase Storage.
-- ============================================================

create table public.pro_portfolio_images (
  id uuid primary key default gen_random_uuid(),

  pro_id uuid not null
    references public.pros(id) on delete cascade,

  image_path text not null,
  caption text,

  sort_order integer not null default 0,

  created_at timestamptz not null default now()
);


-- ============================================================
-- INDEXES
-- ============================================================

create index pros_city_idx
  on public.pros(city);

create index pros_postcode_idx
  on public.pros(postcode);

create index pros_location_idx
  on public.pros(latitude, longitude);

create index customers_city_idx
  on public.customers(city);

create index customers_postcode_idx
  on public.customers(postcode);

create index customers_location_idx
  on public.customers(latitude, longitude);

create index pro_services_category_idx
  on public.pro_services(service_category_id);

create index pro_portfolio_images_pro_idx
  on public.pro_portfolio_images(pro_id);