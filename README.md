# Zuperior — Demo Trading Workspace

A responsive Zuperior-style trading website and paper-trading workspace. The public site, market explorer, dashboard, terminal, performance journal, tools and learning hub are hosted on GitHub Pages. All account balances and trades in this project are virtual.

## Product

- Premium public website with Home, Dashboard, Markets, Platforms, Tools, Academy, Partners, Why Zuperior, Demo Account and Contact pages.
- Responsive paper-trading terminal with TradingView charts, 1 / 2 / 4 / 8 chart layouts, searchable instruments, favorites and a compact order ticket.
- 123 instrument catalogue across Forex, Stocks, Commodities, Indices and Crypto.
- Market and pending LIMIT / STOP demo orders, optional Stop Loss / Take Profit, position P/L, close/cancel actions and account margin overview.
- Three order workflows: Regular form, One-Click demo trading and Risk Calculator.
- Price alerts, Kill Switch, chart position overlays and saved chart/watchlist preferences.
- Demo account dashboard with equity, margin, exposure, recent positions and quick demo ticket.
- Performance Studio with closed-trade metrics, an equity curve and CSV export.
- Smart Tools: instrument-aware trading calculator, risk sizing, indicative currency conversion, TradingView technical overview, news timeline and economic calendar.
- Learning Hub with five short lessons and interactive knowledge checks.
- PWA manifest and service-worker app-shell caching.

## Architecture

- **Frontend:** Next.js 16, React 19, TypeScript and responsive CSS.
- **Hosting:** GitHub Pages static export.
- **Backend:** Supabase Postgres and the `zuperior-terminal` Supabase Edge Function.
- **Market feed:** Yahoo Finance Chart API. When bid/ask are not supplied, the demo backend estimates an indicative spread using instrument-specific defaults. Quotes may be delayed, stale or unavailable.
- **Charts / analysis widgets:** TradingView embeds. TradingView chart widgets are a visual tool and are not the simulator's execution feed.
- **Demo sessions:** The browser creates a random local session token; the Edge Function hashes the token before storing it in `demo_sessions`. Sessions expire after 90 days.
- **Order safety:** The browser never writes demo order tables directly. The Edge Function validates order parameters and uses server-side Supabase access/RPCs. Demo tables have RLS enabled and no direct browser-role access.

## Routes

| Route | Purpose |
|---|---|
| `/` | Premium Zuperior landing page and market pulse |
| `/dashboard/` | Demo account overview and quick ticket |
| `/dashboard/performance/` | Performance metrics and trade journal |
| `/terminal/` | Full demo trading terminal |
| `/markets/` | Searchable 123-instrument market explorer |
| `/platforms/` | Web terminal and platform information |
| `/tools/` | Calculators, currency converter, technical snapshot and news |
| `/tools/economic-calendar/` | TradingView economic calendar |
| `/academy/` | Lessons and knowledge checks |
| `/demo-trading/` | Demo account entry page |
| `/partners/` | Partner tier information and official portal link |
| `/why-zuperior/` | Product principles |
| `/contact/` | Demo support and official contact links |

## Local development

Use Node.js 22 or a supported current Node version.

```bash
cp .env.example .env.local
# Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm install
npm run dev
```

Production build:

```bash
npm run build
```

The GitHub Pages workflow also runs `scripts/smoke-demo.mjs`, which creates an isolated demo session and checks:
1. $10,000 initial balance and the 123-instrument catalogue.
2. Market order open and close.
3. Pending stop order creation and cancellation.
4. Price alert creation and cancellation.
5. Kill Switch blocks a new order and can be released.

The smoke test uses a unique session token for each workflow run. It does not touch a user's normal browser session.

## Supabase setup

The current demo backend is in `supabase/functions/zuperior-terminal/index.ts`. The schema is recorded in `supabase/migrations/20261129145938_create_zuperior_demo_terminal.sql`.

Tables:
- `demo_accounts`
- `demo_sessions`
- `demo_orders`
- `demo_alerts`
- `demo_quote_cache`
- `demo_preferences`

The Edge Function needs Supabase's server-side `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` environment variables. Keep the service-role key inside Supabase; never publish it in a `NEXT_PUBLIC_*` variable or commit it to GitHub.

The function is deployed as `zuperior-terminal` with JWT verification disabled because the browser sends a hashed-session identifier in `x-demo-token` and the public Supabase publishable key. The function validates the session and owns all writes to demo tables.

## GitHub Pages deployment

The workflow is `.github/workflows/deploy-pages.yml`.

1. In repository Settings → Pages, select **GitHub Actions** as the build/deploy source.
2. In Settings → Secrets and variables → Actions → Variables, define:
   - `NEXT_PUBLIC_SUPABASE_URL` — the Supabase project URL.
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — the public `sb_publishable_...` key.
3. Push to `main`. The workflow installs dependencies, runs `npm run build`, runs the Supabase smoke tests, uploads `out/` and deploys to Pages.

Only the publishable key belongs in GitHub Pages variables. Never put a Supabase service-role key, database password, trading credential or private API key in the frontend.

## Important limitations

- This is **demo-only**. There are no real deposits, withdrawals, wallet custody, broker execution, MT5 account connection or live account onboarding.
- Quotes are third-party indicative data; they are not guaranteed to be live, executable or identical to a broker's bid/ask. If a fresh quote is unavailable, the terminal blocks new orders for that instrument.
- TradingView embeds can have independent symbols, prices, delays, availability and provider terms.
- Performance Studio uses the most recent 100 closed demo positions returned by the backend. It is an educational journal, not a broker statement or audited performance record.
- Partner page content links to the official partner portal. This project does not create referral links, calculate commissions or pay partners.
- Learning content is educational only and is not a signal service or investment advice.

## Legacy data

Older Arena/MT5 database objects and historical records may remain in the existing Supabase project for compatibility. They are not used by the current public website or the `zuperior-terminal` demo order flow.
