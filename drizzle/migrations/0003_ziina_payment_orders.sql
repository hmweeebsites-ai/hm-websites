create table public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  site_type text not null,
  services text[] not null default '{}',
  admin_option text,
  business_name text not null,
  order_message text not null,
  lang text not null default 'ar' check (lang in ('ar','en')),
  setup_total_aed integer not null,
  amount_fils integer not null check (amount_fils >= 200),
  currency text not null default 'AED' check (currency = 'AED'),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','cancelled')),
  test_mode boolean not null,
  ziina_payment_intent_id text unique,
  ziina_status text,
  ziina_redirect_url text,
  last_error text,
  paid_at timestamptz,
  status_updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint payment_orders_paid_has_time check ((payment_status = 'paid') = (paid_at is not null))
);
grant all on public.payment_orders to service_role;
alter table public.payment_orders enable row level security;
comment on table public.payment_orders is 'Ziina online payments. No policies on purpose: reachable only from server code with the service role.';

create table public.payment_config (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
grant all on public.payment_config to service_role;
alter table public.payment_config enable row level security;
comment on table public.payment_config is 'Internal payment settings (e.g. registered Ziina webhook URL). Server-only, no policies on purpose.';

create function public.protect_paid_order() returns trigger
language plpgsql set search_path = public as $$
begin
  if old.payment_status = 'paid' and (
    new.payment_status <> 'paid'
    or new.amount_fils <> old.amount_fils
    or new.paid_at is distinct from old.paid_at
    or new.ziina_payment_intent_id is distinct from old.ziina_payment_intent_id
  ) then
    raise exception 'A paid order cannot be changed';
  end if;
  return new;
end $$;
revoke execute on function public.protect_paid_order() from public, anon, authenticated;

create trigger payment_orders_protect_paid before update on public.payment_orders
for each row execute function public.protect_paid_order();