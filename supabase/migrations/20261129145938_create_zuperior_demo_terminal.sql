create table if not exists public.demo_accounts (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default 'Demo User',
  currency text not null default 'USD' check (char_length(currency) = 3),
  balance numeric(20,8) not null default 10000 check (balance >= 0),
  credit numeric(20,8) not null default 0 check (credit >= 0),
  leverage integer not null default 2000 check (leverage between 1 and 2000),
  trading_paused boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.demo_sessions (
  token_hash text primary key,
  account_id uuid not null references public.demo_accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '90 days')
);

create table if not exists public.demo_orders (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.demo_accounts(id) on delete cascade,
  symbol text not null,
  side text not null check (side in ('BUY','SELL')),
  order_type text not null check (order_type in ('MARKET','LIMIT','STOP')),
  status text not null default 'open' check (status in ('open','pending','closed','cancelled')),
  lots numeric(20,8) not null check (lots >= 0.01 and lots <= 100),
  contract_size numeric(20,8) not null check (contract_size > 0),
  leverage integer not null check (leverage > 0),
  margin_used numeric(20,8) not null default 0 check (margin_used >= 0),
  entry_price numeric(24,10),
  trigger_price numeric(24,10),
  exit_price numeric(24,10),
  stop_loss numeric(24,10),
  take_profit numeric(24,10),
  realized_profit numeric(20,8),
  spread_at_entry numeric(20,10) not null default 0,
  opened_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.demo_alerts (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.demo_accounts(id) on delete cascade,
  symbol text not null,
  condition text not null check (condition in ('ABOVE','BELOW')),
  target_price numeric(24,10) not null check (target_price > 0),
  status text not null default 'active' check (status in ('active','triggered','cancelled')),
  created_at timestamptz not null default now(),
  triggered_at timestamptz
);

create table if not exists public.demo_quote_cache (
  symbol text primary key,
  mid numeric(24,10) not null,
  bid numeric(24,10) not null,
  ask numeric(24,10) not null,
  spread numeric(20,10) not null,
  source text not null,
  currency text not null default 'USD',
  market_state text,
  price_as_of timestamptz,
  received_at timestamptz not null default now(),
  check (bid > 0 and ask >= bid and mid > 0)
);

create table if not exists public.demo_preferences (
  account_id uuid primary key references public.demo_accounts(id) on delete cascade,
  watchlist_symbols text[] not null default array['EURUSD','GBPUSD','USDJPY','XAUUSD','NAS100','US30','BTCUSD']::text[],
  active_symbol text not null default 'EURUSD',
  timeframe text not null default '1m',
  chart_layout integer not null default 1 check (chart_layout in (1,2,4,8)),
  chart_slots jsonb not null default '[]'::jsonb,
  order_mode text not null default 'regular' check (order_mode in ('regular','one-click','risk-calculator')),
  updated_at timestamptz not null default now()
);

create index if not exists demo_orders_account_status_idx on public.demo_orders(account_id,status,created_at desc);
create index if not exists demo_alerts_account_status_idx on public.demo_alerts(account_id,status,created_at desc);
create index if not exists demo_sessions_account_idx on public.demo_sessions(account_id);

alter table public.demo_accounts enable row level security;
alter table public.demo_sessions enable row level security;
alter table public.demo_orders enable row level security;
alter table public.demo_alerts enable row level security;
alter table public.demo_quote_cache enable row level security;
alter table public.demo_preferences enable row level security;

revoke all on public.demo_accounts, public.demo_sessions, public.demo_orders, public.demo_alerts, public.demo_quote_cache, public.demo_preferences from anon, authenticated;
grant all on public.demo_accounts, public.demo_sessions, public.demo_orders, public.demo_alerts, public.demo_quote_cache, public.demo_preferences to service_role;

create or replace function public.create_demo_order(
  p_account_id uuid,
  p_symbol text,
  p_side text,
  p_order_type text,
  p_lots numeric,
  p_entry_price numeric,
  p_trigger_price numeric,
  p_stop_loss numeric,
  p_take_profit numeric,
  p_contract_size numeric,
  p_leverage integer,
  p_margin_used numeric,
  p_spread numeric
) returns public.demo_orders
language plpgsql
set search_path = public
as $$
declare
  v_account public.demo_accounts;
  v_existing_margin numeric(20,8);
  v_order public.demo_orders;
begin
  select * into v_account from public.demo_accounts where id = p_account_id for update;
  if not found then raise exception 'Demo account not found'; end if;
  if v_account.trading_paused then raise exception 'Kill Switch is active. Trading is paused.'; end if;
  if p_side not in ('BUY','SELL') then raise exception 'Invalid order side'; end if;
  if p_order_type not in ('MARKET','LIMIT','STOP') then raise exception 'Invalid order type'; end if;
  if p_lots < 0.01 or p_lots > 100 then raise exception 'Volume must be between 0.01 and 100 lots'; end if;
  if p_contract_size <= 0 or p_leverage <= 0 or p_margin_used < 0 then raise exception 'Invalid instrument specification'; end if;
  if p_order_type <> 'MARKET' and (p_trigger_price is null or p_trigger_price <= 0) then
    raise exception 'A valid trigger price is required for pending orders';
  end if;
  select coalesce(sum(margin_used),0) into v_existing_margin
    from public.demo_orders where account_id = p_account_id and status in ('open','pending');
  if v_existing_margin + p_margin_used > (v_account.balance + v_account.credit) * 0.95 then
    raise exception 'Insufficient free margin';
  end if;
  insert into public.demo_orders (
    account_id,symbol,side,order_type,status,lots,contract_size,leverage,margin_used,
    entry_price,trigger_price,stop_loss,take_profit,spread_at_entry,opened_at
  ) values (
    p_account_id,p_symbol,p_side,p_order_type,
    case when p_order_type = 'MARKET' then 'open' else 'pending' end,
    p_lots,p_contract_size,p_leverage,p_margin_used,
    case when p_order_type = 'MARKET' then p_entry_price else null end,
    case when p_order_type = 'MARKET' then null else p_trigger_price end,
    p_stop_loss,p_take_profit,p_spread,
    case when p_order_type = 'MARKET' then now() else null end
  ) returning * into v_order;
  return v_order;
end;
$$;

create or replace function public.close_demo_order(
  p_account_id uuid,
  p_order_id uuid,
  p_exit_price numeric,
  p_realized_profit numeric
) returns public.demo_orders
language plpgsql
set search_path = public
as $$
declare
  v_account public.demo_accounts;
  v_order public.demo_orders;
begin
  select * into v_account from public.demo_accounts where id = p_account_id for update;
  if not found then raise exception 'Demo account not found'; end if;
  select * into v_order from public.demo_orders
    where id = p_order_id and account_id = p_account_id and status = 'open'
    for update;
  if not found then raise exception 'Open demo position not found'; end if;
  update public.demo_orders set status='closed', exit_price=p_exit_price,
    realized_profit=p_realized_profit, closed_at=now()
    where id=p_order_id returning * into v_order;
  update public.demo_accounts set balance=balance+p_realized_profit, updated_at=now()
    where id=p_account_id;
  return v_order;
end;
$$;

revoke all on function public.create_demo_order(uuid,text,text,text,numeric,numeric,numeric,numeric,numeric,numeric,integer,numeric,numeric) from public, anon, authenticated;
revoke all on function public.close_demo_order(uuid,uuid,numeric,numeric) from public, anon, authenticated;
grant execute on function public.create_demo_order(uuid,text,text,text,numeric,numeric,numeric,numeric,numeric,numeric,integer,numeric,numeric) to service_role;
grant execute on function public.close_demo_order(uuid,uuid,numeric,numeric) to service_role;
