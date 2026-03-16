-- ZITU core schema (security-first).
-- Recommended: keep RLS enabled and access DB only via server (service role).

create extension if not exists "pgcrypto";

-- USERS (platform-controlled auth, not Supabase Auth)
create table if not exists public.users (
  id text primary key,
  role text not null check (role in ('customer','business','delivery','admin')),
  email text not null unique,
  password_hash text not null,
  email_verified boolean not null default false,
  phone_verified boolean not null default false,
  failed_login_count int not null default 0,
  locked_until timestamptz null,
  last_login_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_profiles (
  user_id text primary key references public.users(id) on delete cascade,
  full_name text not null,
  mobile text not null,
  location text not null,
  avatar_url text null,
  created_at timestamptz not null default now()
);

create table if not exists public.business_profiles (
  user_id text primary key references public.users(id) on delete cascade,
  owner_name text not null,
  business_name text not null,
  business_type text not null,
  category text not null,
  phone text not null,
  address text not null,
  city text not null,
  state text not null,
  country text not null,
  gst_or_tax_id text null,
  registration_no text null,
  years_in_business int null,
  description text null,
  website text null,
  logo_url text null,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.auth_sessions (
  id text primary key,
  user_id text not null references public.users(id) on delete cascade,
  refresh_token_hash text not null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz null
);

create index if not exists auth_sessions_user_id_idx on public.auth_sessions(user_id);

-- POSTS (dynamic feed)
create table if not exists public.posts (
  id text primary key,
  author_user_id text not null references public.users(id) on delete cascade,
  kind text not null check (kind in ('update','offer','announcement','launch')),
  title text not null,
  body text not null,
  media_urls text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists posts_created_at_idx on public.posts(created_at desc);

-- MARKETPLACE LISTINGS
create table if not exists public.listings (
  id text primary key,
  owner_user_id text not null references public.users(id) on delete cascade,
  type text not null check (type in ('product','service','bulk_deal')),
  title text not null,
  description text not null,
  price numeric(12,2) null check (price is null or price >= 0),
  currency text not null default 'INR',
  stock int null check (stock is null or stock >= 0),
  images text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists listings_owner_idx on public.listings(owner_user_id);
create index if not exists listings_active_idx on public.listings(is_active, created_at desc);

-- AUCTIONS
create table if not exists public.auctions (
  id text primary key,
  owner_user_id text not null references public.users(id) on delete cascade,
  title text not null,
  description text not null,
  images text[] not null default '{}',
  start_bid numeric(12,2) not null check (start_bid >= 0),
  reserve_price numeric(12,2) null check (reserve_price is null or reserve_price >= 0),
  min_increment numeric(12,2) not null default 1 check (min_increment > 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','live','ended','cancelled')),
  winner_user_id text null references public.users(id) on delete set null,
  winning_bid numeric(12,2) null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists auctions_status_time_idx on public.auctions(status, ends_at);

create table if not exists public.bids (
  id text primary key,
  auction_id text not null references public.auctions(id) on delete cascade,
  bidder_user_id text not null references public.users(id) on delete cascade,
  amount numeric(12,2) not null check (amount >= 0),
  created_at timestamptz not null default now()
);
create index if not exists bids_auction_amount_idx on public.bids(auction_id, amount desc, created_at desc);
create index if not exists bids_bidder_idx on public.bids(bidder_user_id, created_at desc);

-- CHAT / INQUIRIES (minimal)
create table if not exists public.conversations (
  id text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id text not null references public.conversations(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id text primary key,
  conversation_id text not null references public.conversations(id) on delete cascade,
  sender_user_id text not null references public.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages(conversation_id, created_at asc);

-- ORDERS / PAYMENTS (payment gateway integration hooks)
create table if not exists public.orders (
  id text primary key,
  buyer_user_id text not null references public.users(id) on delete restrict,
  seller_user_id text not null references public.users(id) on delete restrict,
  status text not null default 'created' check (status in ('created','paid','processing','shipped','delivered','cancelled','refunded')),
  currency text not null default 'INR',
  subtotal numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  delivery_fee numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  address_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists orders_buyer_idx on public.orders(buyer_user_id, created_at desc);

create table if not exists public.payments (
  id text primary key,
  order_id text not null references public.orders(id) on delete cascade,
  provider text not null check (provider in ('stripe','razorpay')),
  provider_payment_id text null,
  status text not null default 'created' check (status in ('created','authorized','captured','failed','refunded')),
  amount numeric(12,2) not null,
  currency text not null default 'INR',
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists payments_order_idx on public.payments(order_id, created_at desc);

-- NOTIFICATIONS
create table if not exists public.notifications (
  id text primary key,
  user_id text not null references public.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications(user_id, created_at desc);

-- ADMIN AUDIT LOGS
create table if not exists public.audit_logs (
  id text primary key,
  admin_user_id text not null references public.users(id) on delete restrict,
  action text not null,
  target_table text not null,
  target_id text null,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_admin_idx on public.audit_logs(admin_user_id, created_at desc);

-- SECURITY: enable RLS everywhere (server uses service role to bypass)
alter table public.users enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.business_profiles enable row level security;
alter table public.auth_sessions enable row level security;
alter table public.posts enable row level security;
alter table public.listings enable row level security;
alter table public.auctions enable row level security;
alter table public.bids enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.orders enable row level security;
alter table public.payments enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

