# Ahum Patel Oil — Global Trading Workspace

A responsive Ahum Patel Oil trading workspace, market-data workspace and paper-trading environment. The public site, market explorer, dashboard, terminal, performance journal, tools and learning hub are hosted on GitHub Pages. All account balances and trades in this project are virtual.

## Product

- Premium public website with Home, Dashboard, Markets, Platforms, Tools, Academy, Partners, About Ahum Patel Oil, Paper Account and Contact pages.
- Responsive paper-trading terminal with TradingView charts, 1 / 2 / 4 / 8 chart layouts, searchable instruments, favorites and a compact order ticket.
- 123 instrument catalogue across Forex, Stocks, Commodities, Indices and Crypto.
- Market and pending LIMIT / STOP paper orders, optional Stop Loss / Take Profit, position P/L, close/cancel actions and account margin overview.
- Three order workflows: Regular form, One-Click demo trading and Risk Calculator.
- Price alerts, Kill Switch, chart position overlays and saved chart/watchlist preferences.
- Paper account dashboard with equity, margin, exposure, recent positions and quick demo ticket.
- Performance Studio with closed-trade metrics, an equity curve and CSV export.
- Smart Tools: instrument-aware trading calculator, risk sizing, indicative currency conversion, TradingView technical overview, news timeline and economic calendar.
- Learning Hub with five short lessons and interactive knowledge checks.
- PWA manifest and service-worker app-shell caching.

## Architecture

- **Frontend:** Next.js 16, React 19, TypeScript and responsive CSS.
- **Hosting:** GitHub Pages static export.
- **Backend:** Supabase Postgres and the `zuperior-terminal` Supabase Edge Function.
- **Market feed:** Public Coinbase Exchange REST ticker snapshots provide genuine bid/ask quotes for supported crypto pairs such as BTC-USD without a provider key. Twelve Data REST quote snapshots supply forex, metals, indices and equities when a server-side `TWELVE_DATA_API_KEY` is configured. The previous Yahoo Finance fallback and estimated synthetic spreads have been removed. Only a fresh provider-supplied bid/ask pair is executable; no spread is fabricated.
- **Charts / analysis widgets:** TradingView embeds. TradingView chart widgets are a visual tool and are not the simulator's execution feed.
- **Paper sessions:** The browser creates a random local session token; the Edge Function hashes the token before storing it in `demo_sessions`. Sessions expire after 90 days.
- **Order safety:** The browser never writes account/order tables directly. The Edge Function validates paper-order parameters and uses server-side Supabase access/RPCs. Tables have RLS enabled and no direct browser-role access.

## Routes

| Route | Purpose |
|---|---|
| `/` | Ahum Patel Oil landing page and market pulse |
| `/dashboard/` | Paper account overview and quick ticket |
| `/dashboard/performance/` | Performance metrics and trade journal |
| `/terminal/` | Full trading terminal with paper execution |
| `/markets/` | Searchable 123-instrument market explorer |
| `/platforms/` | Web terminal and platform information |
| `/tools/` | Calculators, currency converter, technical snapshot and news |
| `/tools/economic-calendar/` | TradingView economic calendar |
| `/academy/` | Lessons and knowledge checks |
| `/account/` | Paper account entry page |
| `/partners/` | Partner tier information and official portal link |
| `/why-zuperior/` | Product principles |
| `/contact/` | Trading workspace support and official contact links |

## Visual assets

The landing page and market showcase use responsive Unsplash photography, with native Lucide icons for market classes, navigation, tools and controls. Images are lazy-loaded outside the homepage hero and include dark overlays for text contrast.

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

The GitHub Pages workflow also runs `scripts/smoke-demo.mjs`, which creates an isolated paper session and checks account creation, instruments and available safety/order flows:
1. $10,000 initial balance and the 123-instrument catalogue.
2. Market order open and close.
3. Pending stop order creation and cancellation.
4. Price alert creation and cancellation.
5. Kill Switch blocks a new order and can be released.

The smoke test uses a unique session token for each workflow run. It does not touch a user's normal browser session.

## Supabase setup

The current paper backend is in `supabase/functions/zuperior-terminal/index.ts`. The schema is recorded in `supabase/migrations/20261129145938_create_zuperior_demo_terminal.sql`, with quote-provider fields in `supabase/migrations/20261129160500_real_market_data_provider.sql`.

Tables:
- `demo_accounts`
- `demo_sessions`
- `demo_orders`
- `demo_alerts`
- `demo_quote_cache`
- `demo_preferences`

The Edge Function needs Supabase's server-side `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` environment variables. Keep the service-role key inside Supabase; never publish it in a `NEXT_PUBLIC_*` variable or commit it to GitHub.

The function is deployed as `zuperior-terminal` with JWT verification disabled because the browser sends a random session token in `x-zuperior-session` and the public Supabase publishable key. The Edge Function hashes the token before database lookup. Legacy `x-demo-token` is accepted for compatibility. The function validates the session and owns all writes to demo tables.

## GitHub Pages deployment

The workflow is `.github/workflows/deploy-pages.yml`.

1. In repository Settings → Pages, select **GitHub Actions** as the build/deploy source.
2. In Settings → Secrets and variables → Actions → Variables, define:
   - `NEXT_PUBLIC_SUPABASE_URL` — the Supabase project URL.
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — the public `sb_publishable_...` key.
3. Push to `main`. The workflow installs dependencies, runs `npm run build`, runs the Supabase smoke tests, uploads `out/` and deploys to Pages.

Only the Supabase URL and publishable key belong in GitHub Pages variables. Add `TWELVE_DATA_API_KEY` to Supabase Edge Function secrets, not GitHub Pages or browser variables. Never put a Supabase service-role key, database password, broker credential or provider key in the frontend.

## Important limitations

- Paper orders are simulated; there are no deposits, withdrawals, wallet custody, broker execution or real-money account onboarding. A real broker integration requires a separate authorized broker API/MT5 connection.
- Coinbase Exchange public REST ticker snapshots provide bid/ask for supported crypto spot pairs; they are not tick-by-tick streaming, and the product must be listed by Coinbase. Twelve Data REST snapshots cover the other asset classes and require a server-side provider key plus the appropriate data/display rights. If no fresh bid/ask is available, paper order entry is blocked. Neither feed is a broker.
- TradingView embeds can have independent symbols, prices, delays, availability and provider terms.
- Performance Studio uses the most recent 100 closed demo positions returned by the backend. It is an educational journal, not a broker statement or audited performance record.
- Partner page content links to the official partner portal. This project does not create referral links, calculate commissions or pay partners.
- Learning content is educational only and is not a signal service or investment advice.

## Legacy data

Older Arena/MT5 database objects and historical records may remain in the existing Supabase project for compatibility. They are not used by the current public website or the `zuperior-terminal` paper-order flow.
