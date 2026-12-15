-- MoraAsa VIP membership and payment workflow.
-- Additive migration: does not alter profiles, existing RLS, rewards, withdrawals,
-- advertiser campaign payments, or the existing Super Admin account.

create table if not exists public.vip_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 80),
  price_ariary bigint not null check (price_ariary > 0),
  duration_days smallint not null default 90 check (duration_days = 90),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vip_payments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid not null references public.vip_plans(id),
  payment_method text not null check (payment_method in ('mvola','airtel_money')),
  sender_name text not null check (length(trim(sender_name)) between 2 and 120),
  sender_phone text not null check (length(trim(sender_phone)) between 7 and 25),
  amount bigint not null check (amount > 0),
  transaction_reference text not null check (length(trim(transaction_reference)) between 3 and 120),
  proof_path text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_notes text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.member_vips (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null unique references auth.users(id) on delete cascade,
  plan_id uuid not null references public.vip_plans(id),
  payment_id uuid not null unique references public.vip_payments(id),
  started_at timestamptz not null,
  expires_at timestamptz not null,
  status text not null default 'active' check (status in ('active','expired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_at > started_at)
);

create index if not exists vip_payments_member_created_idx
  on public.vip_payments(member_id, created_at desc);
create index if not exists vip_payments_status_created_idx
  on public.vip_payments(status, created_at desc);
create index if not exists member_vips_expiry_idx
  on public.member_vips(expires_at);

alter table public.vip_plans enable row level security;
alter table public.vip_payments enable row level security;
alter table public.member_vips enable row level security;

drop policy if exists "vip plans readable by authenticated users" on public.vip_plans;
create policy "vip plans readable by authenticated users"
  on public.vip_plans for select to authenticated
  using (is_active or public.is_admin());

drop policy if exists "vip plans manageable by admins" on public.vip_plans;
create policy "vip plans manageable by admins"
  on public.vip_plans for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "members read own vip payments or admins read all" on public.vip_payments;
create policy "members read own vip payments or admins read all"
  on public.vip_payments for select to authenticated
  using (member_id = auth.uid() or public.is_admin());

drop policy if exists "members read own vip membership or admins read all" on public.member_vips;
create policy "members read own vip membership or admins read all"
  on public.member_vips for select to authenticated
  using (member_id = auth.uid() or public.is_admin());

grant select on public.vip_plans, public.vip_payments, public.member_vips to authenticated;
grant insert, update on public.vip_plans to authenticated;

-- Private bucket: uploaded receipts are never public.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vip-payment-proofs','vip-payment-proofs',false,5242880,
        array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "members upload own vip proof" on storage.objects;
create policy "members upload own vip proof"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'vip-payment-proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "members and admins read vip proof" on storage.objects;
create policy "members and admins read vip proof"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'vip-payment-proofs'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

create or replace function public.submit_vip_payment(
  p_plan_id uuid,
  p_payment_method text,
  p_sender_name text,
  p_sender_phone text,
  p_transaction_reference text,
  p_proof_path text
) returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_plan public.vip_plans%rowtype;
  v_payment_id uuid;
begin
  if v_uid is null then raise exception 'Tsy maintsy miditra aloha.'; end if;
  if not exists (
    select 1 from public.profiles
    where id = v_uid and role = 'member' and account_status = 'active'
  ) then raise exception 'Kaonty mpikambana mavitrika ihany no afaka mangataka VIP.'; end if;
  if p_payment_method not in ('mvola','airtel_money') then
    raise exception 'Fomba fandoavana tsy ekena.';
  end if;
  if p_proof_path is null or split_part(p_proof_path,'/',1) <> v_uid::text then
    raise exception 'Tsy mety ny toerana misy ny porofo.';
  end if;
  select * into v_plan from public.vip_plans
  where id = p_plan_id and is_active = true;
  if not found then raise exception 'Tsy hita na tsy mavitrika intsony ilay VIP.'; end if;
  if exists (
    select 1 from public.vip_payments
    where member_id = v_uid and status = 'pending'
  ) then raise exception 'Efa misy fangatahana VIP miandry fanamarinana.'; end if;

  insert into public.vip_payments(
    member_id, plan_id, payment_method, sender_name, sender_phone,
    amount, transaction_reference, proof_path
  ) values (
    v_uid, v_plan.id, p_payment_method, trim(p_sender_name), trim(p_sender_phone),
    v_plan.price_ariary, trim(p_transaction_reference), p_proof_path
  ) returning id into v_payment_id;
  return v_payment_id;
end;
$$;

create or replace function public.review_vip_payment(
  p_payment_id uuid,
  p_decision text,
  p_admin_notes text default null
) returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_payment public.vip_payments%rowtype;
  v_member_vip_id uuid;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Tsy manana alalana Super Admin.';
  end if;
  if p_decision not in ('approved','rejected') then
    raise exception 'Fanapahan-kevitra tsy ekena.';
  end if;

  select * into v_payment
  from public.vip_payments
  where id = p_payment_id
  for update;
  if not found then raise exception 'Tsy hita ny fangatahana VIP.'; end if;
  if v_payment.status <> 'pending' then
    raise exception 'Efa voadinika ity fangatahana ity.';
  end if;

  update public.vip_payments
  set status = p_decision,
      admin_notes = nullif(trim(coalesce(p_admin_notes,'')),''),
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = p_payment_id;

  if p_decision = 'approved' then
    insert into public.member_vips(
      member_id, plan_id, payment_id, started_at, expires_at, status
    ) values (
      v_payment.member_id, v_payment.plan_id, v_payment.id,
      now(), now() + interval '90 days', 'active'
    )
    on conflict (member_id) do update set
      plan_id = excluded.plan_id,
      payment_id = excluded.payment_id,
      started_at = case
        when public.member_vips.expires_at > now()
          then public.member_vips.started_at
        else now()
      end,
      expires_at = greatest(public.member_vips.expires_at, now()) + interval '90 days',
      status = 'active',
      updated_at = now()
    returning id into v_member_vip_id;
  end if;
  return v_payment.member_id;
end;
$$;

revoke all on function public.submit_vip_payment(uuid,text,text,text,text,text) from public;
revoke all on function public.review_vip_payment(uuid,text,text) from public;
grant execute on function public.submit_vip_payment(uuid,text,text,text,text,text) to authenticated;
grant execute on function public.review_vip_payment(uuid,text,text) to authenticated;
