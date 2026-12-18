-- MoraAsa: public community chat (new isolated table; existing tables/RLS are untouched)
create table if not exists public.community_chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null default 'Mpikambana',
  sender_role text not null default 'member',
  category text not null check (category in ('idea','question','complaint','admin_reply')),
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists community_chat_messages_created_at_idx
  on public.community_chat_messages(created_at);

alter table public.community_chat_messages enable row level security;
grant select, insert, delete on table public.community_chat_messages to authenticated;

drop policy if exists "community chat read authenticated" on public.community_chat_messages;
create policy "community chat read authenticated"
on public.community_chat_messages for select
to authenticated
using (true);

drop policy if exists "community chat insert active users" on public.community_chat_messages;
create policy "community chat insert active users"
on public.community_chat_messages for insert
to authenticated
with check (
  user_id = auth.uid()
  and char_length(trim(body)) between 1 and 2000
  and (
    (
      public.is_admin()
      and category in ('idea','question','complaint','admin_reply')
    )
    or
    (
      not public.is_admin()
      and category in ('idea','question','complaint')
      and exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and p.account_status = 'active'
          and p.role in ('member','advertiser')
      )
    )
  )
);

drop policy if exists "community chat admin delete" on public.community_chat_messages;
create policy "community chat admin delete"
on public.community_chat_messages for delete
to authenticated
using (public.is_admin());

create or replace function public.set_community_chat_sender()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user auth.users%rowtype;
  v_role text;
begin
  select * into v_user from auth.users where id = new.user_id;
  select role into v_role from public.profiles where id = new.user_id;
  new.sender_name := coalesce(
    nullif(trim(v_user.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(v_user.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(v_user.email, ''), '@', 1), ''),
    'Mpikambana'
  );
  if public.is_admin() then
    new.sender_role := coalesce(v_role, 'super_admin');
  else
    new.sender_role := coalesce(v_role, 'member');
  end if;
  return new;
end;
$$;

drop trigger if exists community_chat_sender_before_insert on public.community_chat_messages;
create trigger community_chat_sender_before_insert
before insert on public.community_chat_messages
for each row execute function public.set_community_chat_sender();

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'community_chat_messages'
  ) then
    alter publication supabase_realtime add table public.community_chat_messages;
  end if;
end $$;
