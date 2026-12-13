-- MoraAsa: isolated mapping for name + password member login.
-- This is a NEW table only. Existing tables, policies, triggers and Super Admin are untouched.
create table if not exists public.member_login_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null,
  normalized_name text not null unique,
  member_code text not null unique,
  created_at timestamptz not null default now(),
  constraint member_login_full_name_length check (char_length(full_name) between 2 and 150),
  constraint member_login_normalized_name_length check (char_length(normalized_name) between 2 and 150)
);

alter table public.member_login_accounts enable row level security;
revoke all on table public.member_login_accounts from anon, authenticated;
grant all on table public.member_login_accounts to service_role;
