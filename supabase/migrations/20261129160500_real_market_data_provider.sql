alter table public.demo_quote_cache
  alter column bid drop not null,
  alter column ask drop not null,
  alter column spread drop not null;

alter table public.demo_quote_cache
  drop constraint if exists demo_quote_cache_check;

alter table public.demo_quote_cache
  add column if not exists provider text not null default 'legacy',
  add column if not exists data_quality text not null default 'stale',
  add column if not exists change_percent numeric(18,8),
  add column if not exists day_high numeric(24,10),
  add column if not exists day_low numeric(24,10),
  add column if not exists volume numeric(30,8);

alter table public.demo_quote_cache
  drop constraint if exists demo_quote_cache_quality_check;

alter table public.demo_quote_cache
  add constraint demo_quote_cache_quality_check
  check (data_quality = any (array['live','delayed','closed','stale']::text[]));

alter table public.demo_quote_cache
  drop constraint if exists demo_quote_cache_prices_check;

alter table public.demo_quote_cache
  add constraint demo_quote_cache_prices_check
  check (
    mid > 0
    and (bid is null or bid > 0)
    and (ask is null or ask > 0)
    and ((bid is null and ask is null) or (bid is not null and ask is not null))
    and (bid is null or ask >= bid)
  );

-- Remove legacy synthetic bid/ask values. They were estimated, not provider quotes.
update public.demo_quote_cache
set bid = null,
    ask = null,
    spread = null,
    provider = 'legacy',
    data_quality = 'stale',
    source = 'Legacy indicative cache invalidated; refresh from configured provider',
    received_at = now();

update public.demo_accounts set display_name = 'Paper Account' where display_name = 'Demo User';
