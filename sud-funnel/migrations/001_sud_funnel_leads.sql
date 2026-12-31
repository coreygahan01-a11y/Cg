-- Durable lead capture for the SUD Research & Policy funnel.
-- Apply in the Supabase SQL editor (or with the Supabase CLI) before enabling
-- production traffic. The Express API writes with a server-only service role
-- key. RLS is enabled and no public policies are created, so anon and
-- authenticated clients cannot read or write these tables.

create table if not exists public.sud_digest_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  plan text not null default 'free',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sud_digest_subscribers_email_key unique (email),
  constraint sud_digest_subscribers_email_format check (
    char_length(email) <= 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
  ),
  constraint sud_digest_subscribers_plan_check check (plan in ('free', 'individual', 'team'))
);

create table if not exists public.sud_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text not null,
  service text not null,
  budget text not null default '',
  details text not null default '',
  created_at timestamptz not null default now(),
  constraint sud_inquiries_name_len check (char_length(name) between 1 and 120),
  constraint sud_inquiries_email_format check (
    char_length(email) <= 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
  ),
  constraint sud_inquiries_company_len check (char_length(company) between 1 and 160),
  constraint sud_inquiries_service_check check (service in ('grant-review', 'protocol-teardown', 'retainer')),
  constraint sud_inquiries_budget_check check (budget in ('', '1.5k', '5k', 'scope')),
  constraint sud_inquiries_details_len check (char_length(details) <= 4000)
);

create table if not exists public.sud_toolkit_waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  product text not null,
  created_at timestamptz not null default now(),
  constraint sud_toolkit_waitlist_name_len check (char_length(name) between 1 and 120),
  constraint sud_toolkit_waitlist_email_format check (
    char_length(email) <= 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
  ),
  constraint sud_toolkit_waitlist_product_check check (product in ('checklist', 'tracker'))
);

create index if not exists sud_digest_subscribers_created_at_idx
  on public.sud_digest_subscribers (created_at desc);
create index if not exists sud_inquiries_created_at_idx
  on public.sud_inquiries (created_at desc);
create index if not exists sud_toolkit_waitlist_created_at_idx
  on public.sud_toolkit_waitlist (created_at desc);

alter table public.sud_digest_subscribers enable row level security;
alter table public.sud_inquiries enable row level security;
alter table public.sud_toolkit_waitlist enable row level security;

revoke all on table public.sud_digest_subscribers from anon, authenticated, public;
revoke all on table public.sud_inquiries from anon, authenticated, public;
revoke all on table public.sud_toolkit_waitlist from anon, authenticated, public;

-- Required after 2026-10-30: new public tables are not exposed to the Data API
-- until a role is granted access. Only the server-side service role is granted.
grant select, insert, update on table public.sud_digest_subscribers to service_role;
grant select, insert on table public.sud_inquiries to service_role;
grant select, insert on table public.sud_toolkit_waitlist to service_role;
