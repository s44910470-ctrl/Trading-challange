# Zuperior Demo Workspace — Setup & Operations

## Current product

The repository now hosts a Zuperior-style public website and a separate paper-trading workspace. The old two-player challenge interface is no longer the active product.

- Public home and product pages: GitHub Pages.
- Demo dashboard, terminal, market explorer and trade journal: GitHub Pages frontend.
- Demo accounts, sessions, orders, alerts, quotes and preferences: Supabase.
- Quotes: Yahoo Finance Chart API through the Edge Function.
- Charts, technical snapshot, news and economic calendar: embedded TradingView widgets.

All account balances and orders in this deployment are virtual.

## GitHub Pages variables

In GitHub repository Settings → Pages, choose **GitHub Actions**.

In Settings → Secrets and variables → Actions → Variables, create:

- `NEXT_PUBLIC_SUPABASE_URL` — the current Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — the public `sb_publishable_...` key.

These two values are browser-visible by design. Do not put the Supabase service-role key, a database password or any broker credential in GitHub Actions variables used by the static frontend.

The deployment workflow is `.github/workflows/deploy-pages.yml`. It builds the static app, runs `scripts/smoke-demo.mjs`, uploads `out/` and deploys GitHub Pages.

## Supabase Edge Function

Function name: `zuperior-terminal`

Source: `supabase/functions/zuperior-terminal/index.ts`

The function uses server-side `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. The service-role key must remain inside Supabase Edge Function secrets.

Browser requests include:
- `apikey`: the public Supabase publishable key.
- `x-demo-token`: a random browser session token.

The Edge Function hashes the token with SHA-256 before storing it in `demo_sessions`. A new session gets a virtual USD account with a $10,000 starting balance. Sessions expire after 90 days.

## Database objects

The current demo backend uses:

- `public.demo_accounts`
- `public.demo_sessions`
- `public.demo_orders`
- `public.demo_alerts`
- `public.demo_quote_cache`
- `public.demo_preferences`

Server-only RPCs:
- `public.create_demo_order(...)`
- `public.close_demo_order(...)`

The schema is recorded in `supabase/migrations/20261129145938_create_zuperior_demo_terminal.sql`. Browser roles do not have direct table privileges. RLS is enabled; Edge Function service-role access performs database operations after validating the demo session.

## Market data

The Edge Function requests Yahoo Finance chart quotes for the instrument mappings in `INSTRUMENTS`.

- Cache freshness for a quote: 10 seconds.
- Terminal refresh interval: 15 seconds.
- Portal/dashboard refresh interval: 20 seconds.
- When bid/ask are returned, they are used as the reference.
- When bid/ask are absent, the function estimates an indicative spread using the instrument's default spread percentage/minimum tick.
- If an upstream request fails but a cached quote exists, the quote is marked stale. New orders are rejected when the required quote is stale.

This is not a tick feed or a broker execution price. TradingView's chart is a separate chart/data embed, so its price may differ from the simulator quote.

## Demo account behaviour

- Starting virtual balance: $10,000 USD.
- Account leverage defaults to 1:2000; actual instrument leverage is set in the backend instrument catalogue.
- Supported order types: Market, Limit and Stop.
- Volume range: 0.01–100 lots, subject to free-margin and instrument sizing validation.
- Optional Stop Loss and Take Profit.
- Floating P/L uses the bid/ask side needed to close the position and applies configured quote-currency conversion to USD.
- Pending orders are evaluated when a fresh quote is loaded.
- Stop Loss and Take Profit are also evaluated on quote refreshes.
- Price alerts can be above/below a target and transition to triggered when the quote crosses the level.
- Kill Switch blocks new orders; existing positions remain available to close.
- Reset sets balance to $10,000, clears credit, releases Kill Switch and cancels active/pending orders. Closed history remains visible.

The simulator is a practice environment, not an exchange-grade matching engine. Quote gaps can occur between refreshes, and stop levels are not guaranteed maximum-loss prices.

## Market catalogue

The backend currently exposes 123 instruments across:
- Forex
- Stocks
- Commodities
- Indices
- Crypto

Instrument symbols, quote currency, contract size, precision and leverage are defined in the Edge Function's instrument catalogue.

## TradingView widgets

TradingView embeds are used for:
- Terminal chart panels.
- Technical overview on the Smart Tools page.
- Market news timeline.
- Economic calendar.

These are separate third-party embeds and are not used for server-side order pricing or fill decisions. If a widget is blocked or unavailable, the demo quote/order flow can still function independently.

## Smoke test

Run locally after setting the two public Supabase environment variables:

```bash
node scripts/smoke-demo.mjs
```

The smoke test creates a unique session and verifies:
1. $10,000 initial balance and at least 100 instruments.
2. Open/close a 0.01-lot market demo order when a fresh EURUSD/XAUUSD quote is available.
3. Create/cancel a pending stop order.
4. Create/cancel a price alert.
5. Kill Switch returns HTTP 423 for a blocked order, then can be released.

The workflow uses a separate one-off session and does not modify an existing browser session.

## Routes

- `/` — Home
- `/dashboard/` — Demo account dashboard
- `/dashboard/performance/` — Performance and trade journal
- `/terminal/` — Demo trading terminal
- `/markets/` — Searchable instrument catalogue
- `/platforms/` — Trading platforms
- `/tools/` — Calculators, converter, technical overview and news
- `/tools/economic-calendar/` — Economic calendar
- `/academy/` — Learning Hub
- `/demo-trading/` — Demo account onboarding
- `/partners/` — Partner information
- `/why-zuperior/` — Product overview
- `/contact/` — Contact information

## Legacy data

Legacy Arena and MT5 tables/functions may remain in the Supabase project for historical compatibility. The current site does not use the old two-player challenge backend, invite codes, participant accounts or MT5 order ingestion.
