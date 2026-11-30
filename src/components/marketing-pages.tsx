import Link from "next/link";
import { Activity, ArrowRight, ArrowUpRight, BarChart3, BellRing, CalendarDays, Check, ChevronRight, Clock, Gauge, Globe2, LayoutGrid, LineChart, Menu, BookOpen, RefreshCw, ShieldCheck, SlidersHorizontal, Smartphone, Sparkles, TrendingUp, Coins, ChartCandlestick, Wallet, Zap, Droplet } from "lucide-react";
import type { ReactNode } from "react";
import { MarketExplorer, MarketPulseRail } from "@/components/zuperior-portal";

const nav=[
  {label:"Trading",href:"/terminal/",icon:LineChart},
  {label:"Dashboard",href:"/dashboard/",icon:Wallet},
  {label:"Markets",href:"/markets/",icon:Globe2},
  {label:"Platforms",href:"/platforms/",icon:LayoutGrid},
  {label:"Tools",href:"/tools/",icon:SlidersHorizontal},
  {label:"Academy",href:"/academy/",icon:BookOpen},
  {label:"Partners",href:"/partners/",icon:Sparkles},
];
export function MarketingShell({children,active}:{children:ReactNode;active?:string}){
  return <div className="marketing-site">
    <header className="marketing-header">
      <Link href="/" className="marketing-logo" aria-label="Ahum Patel Oil home">
        <span className="marketing-logo-mark"><Droplet size={20} fill="currentColor"/></span>
        <span><b>AHUM PATEL OIL</b><small>ENERGY · MARKETS · TRADING</small></span>
      </Link>
      <nav className="marketing-nav">
        {nav.map(n=>{const Icon=n.icon;return <Link key={n.href} href={n.href} className={active===n.label?"active":""}><Icon size={12} strokeWidth={1.9}/><span>{n.label}</span></Link>;})}
      </nav>
      <div className="marketing-header-actions">
        <Link href="/account/" className="header-secondary">Paper Account</Link><Link href="/contact/" className="header-secondary">Contact</Link>
        <Link href="/terminal/" className="header-cta">Open Terminal <ArrowUpRight size={14}/></Link>
      </div>
      <details className="marketing-mobile-menu">
        <summary aria-label="Open menu"><Menu size={21}/></summary>
        <div className="marketing-mobile-menu-list">
          {nav.map(n=>{const Icon=n.icon;return <Link key={n.href} href={n.href}><Icon size={15}/>{n.label}</Link>;})}
          <Link href="/account/">Paper Account</Link>
          <Link href="/contact/">Contact</Link>
          <Link href="/terminal/">Open Terminal</Link>
        </div>
      </details>
    </header>
    {children}
    <footer className="marketing-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="marketing-logo"><span className="marketing-logo-mark"><Droplet size={19} fill="currentColor"/></span><span><b>AHUM PATEL OIL</b><small>ENERGY · MARKETS · TRADING</small></span></Link>
          <p>Explore global markets, practise with a paper balance and build confidence with a modern trading workspace.</p>
          <span className="footer-paper-note">Ahum Patel Oil · Market & Trading Workspace</span>
        </div>
        <div className="footer-col"><b>Explore</b><Link href="/dashboard/">Dashboard</Link><Link href="/markets/">Markets</Link><Link href="/platforms/">Platforms</Link><Link href="/academy/">Learning Hub</Link><Link href="/why-zuperior/">About Ahum Patel Oil</Link></div>
        <div className="footer-col"><b>Tools</b><Link href="/tools/">Trading Calculators</Link><Link href="/tools/economic-calendar/">Economic Calendar</Link><Link href="/terminal/">Web Terminal</Link></div>
        <div className="footer-col"><b>Accounts</b><Link href="/dashboard/">Dashboard</Link><Link href="/account/">Paper Account</Link><Link href="/terminal/">Start Paper Trading</Link><Link href="/partners/">Partners</Link><Link href="/contact/">Contact</Link></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Ahum Patel Oil</span><span>Market prices may be delayed. Trading is simulated; no real funds or broker orders.</span><div className="footer-legal-links"><Link href="/contact/">Company contact</Link><span>Paper trading only · No real broker orders</span><Link href="/contact/">Support <ArrowUpRight size={12}/></Link></div></div>
    </footer>
  </div>;
}

function Eyebrow({children}:{children:ReactNode}){return <span className="marketing-eyebrow"><i/>{children}</span>}
function PageHero({eyebrow,title,description,children}:{eyebrow:string;title:ReactNode;description:string;children?:ReactNode}){
  return <section className="marketing-page-hero"><div className="marketing-container"><Eyebrow>{eyebrow}</Eyebrow><h1>{title}</h1><p>{description}</p>{children}</div><div className="hero-glow hero-glow-a"/><div className="hero-glow hero-glow-b"/></section>;
}
function FeatureCard({icon:Icon,title,body,href}:{icon:any;title:string;body:string;href?:string}){
  const content=<><span className="feature-icon"><Icon size={20}/></span><h3>{title}</h3><p>{body}</p>{href&&<span className="feature-arrow">Explore <ArrowUpRight size={14}/></span>}</>;
  return href?<Link className="marketing-feature-card" href={href}>{content}</Link>:<div className="marketing-feature-card">{content}</div>;
}
function SectionHeading({eyebrow,title,body}:{eyebrow:string;title:ReactNode;body?:string}){
  return <div className="section-heading"><Eyebrow>{eyebrow}</Eyebrow><h2>{title}</h2>{body&&<p>{body}</p>}</div>;
}
function MarketVisualShowcase(){
  const assets=[
    {title:"Forex",sub:"GLOBAL CURRENCIES",symbol:"EURUSD · GBPUSD",icon:Globe2,image:"https://images.unsplash.com/photo-1744782211816-c5224434614f?auto=format&fit=crop&fm=jpg&q=85&w=1400",href:"/terminal/?symbol=EURUSD",tone:"fx"},
    {title:"Equities",sub:"GLOBAL COMPANIES",symbol:"AAPL · NVDA · MSFT",icon:LineChart,image:"https://images.unsplash.com/photo-1744782211816-c5224434614f?auto=format&fit=crop&fm=jpg&q=85&w=1400",href:"/markets/",tone:"equities"},
    {title:"Commodities",sub:"METALS & ENERGY",symbol:"XAUUSD · XAGUSD",icon:Coins,image:"https://images.unsplash.com/photo-1718752773283-de1f92513671?auto=format&fit=crop&w=1200&q=85",href:"/terminal/?symbol=XAUUSD",tone:"commodities"},
    {title:"Indices",sub:"GLOBAL BENCHMARKS",symbol:"NAS100 · US30 · NIFTY50",icon:ChartCandlestick,image:"https://images.unsplash.com/photo-1744782211816-c5224434614f?auto=format&fit=crop&fm=jpg&q=85&w=1400",href:"/terminal/?symbol=NAS100",tone:"indices"},
    {title:"Crypto",sub:"DIGITAL ASSETS",symbol:"BTCUSD · ETHUSD",icon:Sparkles,image:"https://images.unsplash.com/photo-1744473755637-e09f0c2fab41?auto=format&fit=crop&w=1400&q=85",href:"/terminal/?symbol=BTCUSD",tone:"crypto"},
  ];
  return <div className="market-visual-showcase">
    <div className="market-visual-heading"><div><span className="portal-eyebrow">EXPLORE BY ASSET CLASS</span><h2>Global markets.<br/><em>Distinct perspectives.</em></h2></div><p>Move from currencies to equities, metals, indices and digital assets with one consistent market workflow.</p></div>
    <div className="market-visual-grid">{assets.map((asset,index)=>{
      const Icon=asset.icon;
      return <Link href={asset.href} key={asset.title} className={"market-visual-card market-visual-"+asset.tone}>
        <img src={asset.image} alt={asset.title+" market visual"} loading="lazy" decoding="async"/>
        <span className="market-visual-scrim"/>
        <span className="market-visual-index">0{index+1} / GLOBAL MARKETS</span>
        <span className="market-visual-icon"><Icon size={18}/></span>
        <span className="market-visual-copy"><small>{asset.sub}</small><b>{asset.title}</b><span>{asset.symbol}</span></span>
        <span className="market-visual-arrow"><ArrowUpRight size={16}/></span>
      </Link>;
    })}</div>
  </div>;
}

export function HomePage(){
  return <MarketingShell active="Trading">
    <main className="premium-home">
      <section className="premium-hero">
        <div className="marketing-container premium-hero-grid">
          <div className="premium-hero-copy">
            <span className="premium-kicker"><i/> THE NEXT-GENERATION TRADING WORKSPACE</span>
            <h1>See the market.<br/><em>Own your process.</em></h1>
            <p>Research global instruments, chart with precision and manage every virtual position from one focused trading environment.</p>
            <div className="premium-hero-actions"><Link href="/account/" className="header-cta large">Start with $10,000 paper balance <ArrowUpRight size={16}/></Link><Link href="/terminal/" className="premium-secondary-link">Explore the terminal <ArrowRight size={15}/></Link></div>
            <div className="premium-proof-row"><span><Check size={14}/> 123 market instruments</span><span><Check size={14}/> TradingView-powered charts</span><span><Check size={14}/> Virtual funds only</span></div>
          </div>
          <div className="premium-hero-visual">
            <div className="premium-hero-photo"><img src="https://images.unsplash.com/photo-1744782211816-c5224434614f?auto=format&fit=crop&fm=jpg&q=85&w=1500" alt="Professional market analysis workstation with trading charts" loading="eager" decoding="async"/><span><i/> GLOBAL MARKET INTELLIGENCE</span></div>
            <div className="hero-dashboard-window">
              <div className="hero-window-header"><div><i/><i/><i/></div><span>AHUM PATEL OIL / PORTFOLIO OVERVIEW</span><b>MARKET WORKSPACE</b></div>
              <div className="hero-window-content">
                <div className="hero-window-balance"><div><small>ACCOUNT EQUITY</small><b>$10,000.00</b><span><i/> PAPER ACCOUNT · USD</span></div><div className="hero-window-icon"><Zap size={21}/></div></div>
                <div className="hero-window-chart">
                  <div className="hero-chart-copy"><span>PORTFOLIO OVERVIEW</span><b>Performance at a glance</b></div>
                  <svg viewBox="0 0 540 180" preserveAspectRatio="none" aria-label="Illustrative portfolio chart">
                    <defs><linearGradient id="premium-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a78cf2" stopOpacity=".34"/><stop offset="1" stopColor="#a78cf2" stopOpacity="0"/></linearGradient></defs>
                    {[35,75,115,155].map(y=><line key={y} x1="0" x2="540" y1={y} y2={y} stroke="#98a2bf" strokeOpacity=".13" strokeDasharray="3 6"/>)}
                    <path className="hero-chart-area" d="M0 142 C30 135 34 120 62 128 S101 141 124 106 S167 90 185 108 S221 119 242 91 S280 50 302 67 S341 95 362 73 S394 85 417 55 S454 37 476 43 S513 21 540 16 L540 180 L0 180Z" fill="url(#premium-chart-fill)"/>
                    <path className="hero-chart-line" pathLength="1" d="M0 142 C30 135 34 120 62 128 S101 141 124 106 S167 90 185 108 S221 119 242 91 S280 50 302 67 S341 95 362 73 S394 85 417 55 S454 37 476 43 S513 21 540 16" fill="none" stroke="#b59bf8" strokeWidth="3" strokeLinecap="round"/>
                    <circle className="hero-chart-end-glow" cx="540" cy="16" r="12"/>
                    <circle className="hero-chart-endpoint" cx="540" cy="16" r="5" fill="#d6c8ff" stroke="#a78cf2" strokeWidth="3"/>
                  </svg>
                  <div className="hero-chart-axis"><span>SESSION OPEN</span><span>MARKET CLOSE</span></div>
                </div>
                <div className="hero-window-metrics"><div><small>OPEN POSITIONS</small><b>0</b></div><div><small>FREE MARGIN</small><b>$10,000.00</b></div><div><small>RISK STATUS</small><b className="hero-risk-ok"><i/> READY</b></div></div>
                <div className="hero-window-bottom"><span><i/> ACCOUNT SESSION READY</span><Link href="/dashboard/">Open workspace <ArrowUpRight size={12}/></Link></div>
              </div>
            </div>
            <div className="hero-floating-card"><span>THE CONTROL ROOM</span><b>Research → Plan → Review</b><small>One connected workflow</small></div>
            <div className="hero-orbit hero-orbit-a"/><div className="hero-orbit hero-orbit-b"/>
          </div>
        </div>
        <div className="premium-hero-backdrop"/>
      </section>

      <div className="premium-market-strip"><div className="marketing-container"><MarketPulseRail/></div></div>

      <section className="premium-section premium-value-section">
        <div className="marketing-container">
          <div className="premium-section-heading"><span className="portal-eyebrow">A BETTER WAY TO TRADE</span><h2>One workspace.<br/><em>Every decision connected.</em></h2><p>Go from scanning instruments to analysing charts, placing a paper order and reviewing your process—without juggling disconnected tools.</p></div>
          <div className="premium-bento-grid">
            <Link href="/dashboard/" className="premium-bento-card bento-dashboard"><div className="premium-bento-top"><span>01 / CONTROL CENTRE</span><Wallet size={18}/></div><h3>Your trading<br/><em>dashboard.</em></h3><p>Track virtual equity, free margin, open exposure and recent activity in one clean overview.</p><div className="bento-dashboard-preview"><div><small>PAPER EQUITY</small><b>$10,000.00</b></div><div className="bento-mini-chart"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div><span className="premium-bento-link">Open dashboard <ArrowUpRight size={14}/></span></Link>
            <Link href="/terminal/" className="premium-bento-card bento-terminal"><div className="premium-bento-top"><span>02 / PRO TERMINAL</span><LineChart size={18}/></div><h3>Analyse with<br/><em>more context.</em></h3><p>Multi-chart layouts, searchable markets and a compact order ticket built for focus.</p><div className="bento-chart-art"><div className="bento-candles">{Array.from({length:23},(_,i)=><i key={i} className={i%4===1?"down":""} style={{height:(19+((i*23)%65))+"%"}}/>)}</div><span>EURUSD · 1H</span></div><span className="premium-bento-link">Enter terminal <ArrowUpRight size={14}/></span></Link>
            <Link href="/dashboard/performance/" className="premium-bento-card bento-journal"><div className="premium-bento-top"><span>03 / PERFORMANCE</span><Activity size={18}/></div><h3>Learn from<br/><em>every position.</em></h3><p>Measure wins, losses, realised P/L and your equity progression with a trade journal.</p><div className="bento-journal-preview"><span>WIN RATE</span><b>—</b><small>Build your own history</small></div><span className="premium-bento-link">Review performance <ArrowUpRight size={14}/></span></Link>
            <Link href="/tools/" className="premium-bento-card bento-tools"><div className="premium-bento-top"><span>04 / SMART TOOLS</span><SlidersHorizontal size={18}/></div><h3>Calculate before<br/><em>you commit.</em></h3><p>Position sizing, risk planning, currency conversion and third-party technical context.</p><div className="bento-tool-pills"><span>Risk</span><span>FX rates</span><span>Technical view</span></div><span className="premium-bento-link">Explore tools <ArrowUpRight size={14}/></span></Link>
          </div>
        </div>
      </section>

      <section className="premium-section premium-markets-section">
        <div className="marketing-container">
          <div className="premium-heading-row"><div><span className="portal-eyebrow">GLOBAL MARKET ACCESS</span><h2>One search.<br/><em>123 ways to explore.</em></h2><p>Discover Forex, stocks, indices, commodities and crypto through a single searchable market catalogue.</p></div><Link href="/markets/" className="header-cta">Explore all instruments <ArrowUpRight size={14}/></Link></div>
          <MarketExplorer compact/>
        </div>
      </section>
      <section className="premium-section premium-market-visual-section"><div className="marketing-container"><MarketVisualShowcase/></div></section>

      <section className="premium-section premium-tools-section">
        <div className="marketing-container premium-tools-grid">
          <div className="premium-tools-copy"><span className="portal-eyebrow">THE AHUM PATEL OIL EDGE</span><h2>Better preparation.<br/><em>Clearer decisions.</em></h2><p>Use practical calculators, currency references and independent market context to understand the numbers before opening a paper position.</p><div className="premium-tool-list"><span><Check size={14}/> Risk sizing from equity and stop distance</span><span><Check size={14}/> Indicative FX conversion through USD</span><span><Check size={14}/> TradingView technical and news embeds</span></div><Link href="/tools/" className="header-cta large">Open smart tools <ArrowUpRight size={15}/></Link></div>
          <div className="premium-tools-cards"><Link href="/tools/" className="premium-tool-card"><span><Gauge size={18}/></span><b>Risk calculator</b><small>Set your risk before the order.</small><ArrowUpRight size={14}/></Link><Link href="/tools/" className="premium-tool-card"><span><RefreshCw size={18}/></span><b>Currency converter</b><small>Reference indicative FX rates.</small><ArrowUpRight size={14}/></Link><Link href="/tools/economic-calendar/" className="premium-tool-card"><span><Clock size={18}/></span><b>Economic calendar</b><small>Follow scheduled market events.</small><ArrowUpRight size={14}/></Link><Link href="/tools/" className="premium-tool-card"><span><Activity size={18}/></span><b>Technical snapshot</b><small>Inspect third-party chart studies.</small><ArrowUpRight size={14}/></Link></div>
        </div>
      </section>

      <section className="premium-section premium-learn-section"><div className="marketing-container premium-learn-grid"><div className="premium-learn-art"><div className="learn-art-ring"/><div className="learn-art-number">01—05</div><BookOpen size={42}/><span>LEARN WITH STRUCTURE</span></div><div><span className="portal-eyebrow">THE LEARNING HUB</span><h2>Understand the market.<br/><em>Respect the risk.</em></h2><p>Short, practical lessons cover market structure, candlesticks, order types, position sizing and trade review. Test your understanding as you go.</p><Link href="/academy/" className="header-cta large">Explore the learning hub <ArrowUpRight size={15}/></Link></div></div></section>

      <section className="premium-final-cta"><div className="marketing-container"><div><span className="portal-eyebrow">READY WHEN YOU ARE</span><h2>Make your next step<br/><em>a more informed one.</em></h2><p>Explore the market-data workspace, practise with a $10,000 paper balance and review your own process.</p></div><div><Link href="/account/" className="header-cta large">Create your paper workspace <ArrowUpRight size={15}/></Link><small>No real funds. No broker execution. Virtual practice only.</small></div></div></section>
    </main>
  </MarketingShell>;
}

function InfoIcon(){return <span className="notice-info">i</span>;}

export function MarketsPage(){
  return <MarketingShell active="Markets">
    <PageHero eyebrow="GLOBAL MARKET ACCESS" title={<>One search.<br/><em>Every asset class.</em></>} description="Explore the complete Ahum Patel Oil market catalogue. Search by symbol or asset name, filter by market, build your watchlist and open any instrument in the terminal.">
      <Link href="/terminal/" className="header-cta large">Open Trading Terminal <ArrowUpRight size={15}/></Link>
    </PageHero>
    <section className="section-pad market-visual-section"><div className="marketing-container"><MarketVisualShowcase/></div></section>
    <section className="section-pad"><div className="marketing-container"><MarketExplorer/></div></section>
    <section className="section-pad muted-section"><div className="marketing-container"><div className="market-data-note"><div><span className="portal-eyebrow">MARKET DATA TRANSPARENCY</span><h2>Know what your quote <em>represents.</em></h2><p>Indicative prices are supplied by a third-party market-data source and may be delayed, stale or unavailable. They are not executable broker prices. The terminal blocks new paper orders when the required quote is stale.</p></div><Link href="/terminal/" className="header-cta large">Open the terminal <ArrowUpRight size={14}/></Link></div></div></section>
  </MarketingShell>;
}

export function PlatformsPage(){
  return <MarketingShell active="Platforms"><PageHero eyebrow="TRADING PLATFORMS" title={<>A modern way<br/><em>to trade the markets.</em></>} description="Use the Ahum Patel Oil web terminal with integrated TradingView charts, market watch and account tools. Paper execution only; no broker connection is configured." >
    <Link href="/terminal/" className="header-cta large">Open Web Terminal <ArrowUpRight size={15}/></Link></PageHero>
    <section className="section-pad"><div className="marketing-container platform-page-grid"><div><Eyebrow>PROPRIETARY WEB TERMINAL</Eyebrow><h2>Everything in one<br/><em>trading workspace.</em></h2><p>The terminal brings multi-chart analysis, searchable markets, a configurable order ticket, position management and account metrics together in one responsive workspace.</p><div className="platform-checks"><span><Check size={15}/> TradingView chart embeds</span><span><Check size={15}/> 1 / 2 / 4 / 8 chart layouts</span><span><Check size={15}/> Regular, one-click and risk-calculator modes</span><span><Check size={15}/> Open, pending and closed orders</span><span><Check size={15}/> Price alerts and Kill Switch</span></div><Link href="/terminal/" className="inline-arrow">Launch terminal <ArrowRight size={15}/></Link></div>
      <div className="platform-card"><div className="platform-card-top"><span>WEB TERMINAL</span><span className="platform-card-badge">PAPER</span></div><div className="platform-card-graphic platform-card-image"><img src="https://images.unsplash.com/photo-1744782211816-c5224434614f?auto=format&fit=crop&fm=jpg&q=85&w=1200" alt="Multi-screen professional market charting setup" loading="lazy" decoding="async"/><span className="platform-image-overlay"/><span className="platform-image-caption"><ChartCandlestick size={14}/> MULTI-MARKET ANALYSIS</span><div className="fake-sidebar"/><div className="fake-chart"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="fake-ticket"><i/><i/><i/><i/></div></div><div className="platform-card-footer"><b>Built for focused market analysis</b><span>Web · Mobile · Tablet</span></div></div></div>
    </section>
    <section className="section-pad muted-section"><div className="marketing-container"><SectionHeading eyebrow="INTEGRATED TOOLS" title={<>A clearer view of<br/><em>every market move.</em></>} body="Use the chart and market-data experience together with the order controls and account metrics."/ >
      <div className="platform-feature-grid"><FeatureCard icon={LineChart} title="TradingView charts" body="Technical charts with symbol selection, timeframes and built-in chart tools."/><FeatureCard icon={LayoutGrid} title="Multi-chart view" body="Keep up to eight chart panels in a single workspace."/><FeatureCard icon={ShieldCheck} title="Risk controls" body="Estimate position size, monitor margin and pause new orders with Kill Switch."/></div></div></section>
    <section className="section-pad"><div className="marketing-container mt5-note"><div><Eyebrow>OTHER PLATFORMS</Eyebrow><h2>MetaTrader 5</h2><p>MetaTrader 5 is shown as an external platform option. This workspace does not currently provide a direct MT5 broker connection.</p><a className="inline-arrow" href="https://www.metatrader5.com/" target="_blank" rel="noreferrer">Visit MetaTrader 5 <ArrowUpRight size={14}/></a></div><div className="mt5-mark">MT5</div></div></section>
  </MarketingShell>;
}

export function WhyZuperiorPage(){
  return <MarketingShell active="About Ahum Patel Oil"><PageHero eyebrow="ABOUT AHUM PATEL OIL" title={<>Made for a more<br/><em>thoughtful trading workflow.</em></>} description="A focused trading environment brings market visibility, charting and risk controls into one place." >
    <Link href="/terminal/" className="header-cta large">Explore the Terminal <ArrowUpRight size={15}/></Link></PageHero>
    <section className="section-pad"><div className="marketing-container"><SectionHeading eyebrow="THE AHUM PATEL OIL APPROACH" title={<>Clarity. Control.<br/><em>Better preparation.</em></>} body="Ahum Patel Oil brings market visibility, charting, virtual account tools and risk-aware controls into one workspace."/ >
      <div className="why-grid"><FeatureCard icon={TrendingUp} title="Markets across asset classes" body="A single market list covering Forex, stocks, indices, commodities and crypto."/><FeatureCard icon={LineChart} title="Chart-led workflow" body="Integrated TradingView charting designed around multi-market analysis."/><FeatureCard icon={ShieldCheck} title="Kill Switch" body="Pause new paper orders with a single action when you need to regain control."/><FeatureCard icon={BellRing} title="Risk awareness" body="Estimate position sizing and keep account equity, free margin and open positions visible."/></div>
    </div></section>
    <section className="section-pad muted-section"><div className="marketing-container"><div className="why-statement"><div className="why-statement-bolt"><Zap size={34} fill="currentColor"/></div><div><Eyebrow>AHUM PATEL OIL · ENERGY AND MARKET WORKSPACE</Eyebrow><h2>Make preparation<br/><em>part of every trade.</em></h2><p>Practise in a virtual account, review your decisions and become comfortable with the terminal before using any real-money platform elsewhere.</p><Link href="/account/" className="header-cta large">Open Paper Account <ArrowUpRight size={15}/></Link></div></div></div></section>
  </MarketingShell>;
}

export function PaperAccountPage(){
  return <MarketingShell><PageHero eyebrow="AHUM PATEL OIL · PAPER ACCOUNT" title={<>Practise with virtual<br/><em>money. Learn with confidence.</em></>} description="Explore the market-data workspace with a $10,000 virtual paper balance. Orders remain simulated until a supported broker connection is configured." >
    <Link href="/terminal/" className="header-cta large">Open Paper Account <ArrowUpRight size={15}/></Link></PageHero>
    <section className="section-pad"><div className="marketing-container"><div className="paper-benefit-grid"><FeatureCard icon={Wallet} title=" $10,000 paper balance" body="Start your paper workspace with a virtual account balance."/><FeatureCard icon={ShieldCheck} title="No financial risk" body="Orders and profit/loss are simulated. No deposit or withdrawal is possible."/><FeatureCard icon={Sparkles} title="Strategy tryouts" body="Practise different market ideas and review your order history."/><FeatureCard icon={LineChart} title="Live-style charts" body="TradingView chart embeds with timeframes and analysis tools."/></div>
      <div className="paper-start-card"><div><Eyebrow>YOUR PAPER ACCOUNT</Eyebrow><h2>$10,000 <span>USD virtual</span></h2><p>Open the terminal and a paper account is created automatically in your browser session.</p></div><Link href="/terminal/" className="header-cta large">Start Paper Trading <ArrowUpRight size={15}/></Link></div>
    </div></section>
  </MarketingShell>;
}

export function ContactPage(){
  return <MarketingShell><PageHero eyebrow="CONTACT" title={<>Connect with<br/><em>Ahum Patel Oil.</em></>} description="For support with this website, the paper-trading workspace or its market-data experience, use the support channel below."/>
    <section className="section-pad"><div className="marketing-container contact-grid">
      <div><Eyebrow>COMPANY SUPPORT</Eyebrow><h2>How can we<br/><em>help you?</em></h2><p>Public company email and phone details have not been added to this website yet. Technical issues with this workspace can be reported through the project support page.</p><div className="contact-card"><span>PROJECT SUPPORT</span><a href="https://github.com/s44910470-ctrl/Trading-challange/issues" target="_blank" rel="noreferrer">Open support issues <ArrowUpRight size={13}/></a></div></div>
      <div className="contact-card contact-repo"><div className="contact-symbol"><Droplet size={21}/></div><h3>Ahum Patel Oil workspace</h3><p>Market information and paper-trading tools. All orders on this website are simulated.</p><Link href="/terminal/" className="header-cta">Open Trading Terminal <ArrowUpRight size={14}/></Link></div>
    </div></section>
  </MarketingShell>;
}


export function PartnersPage(){
  return <MarketingShell><PageHero eyebrow="BUSINESS ENQUIRIES" title={<>Build a connection<br/><em>with Ahum Patel Oil.</em></>} description="For business and partnership enquiries, use the company support channel. Any commercial programme, eligibility and terms must be confirmed directly by the company.">
    <Link href="/contact/" className="header-cta large">Contact the company <ArrowUpRight size={15}/></Link></PageHero>
    <section className="section-pad"><div className="marketing-container"><SectionHeading eyebrow="PARTNERSHIPS" title={<>Start with a conversation.</>} body="No referral rates, commission tiers or partner portal are published on this website. Please contact the company before relying on any third-party offer or commercial representation."/>
      <div className="why-grid"><FeatureCard icon={Globe2} title="Business enquiries" body="Use the company contact channel for general collaboration questions."/><FeatureCard icon={ShieldCheck} title="Verified terms" body="Commercial terms and agreements should be provided and confirmed directly by the company."/><FeatureCard icon={BookOpen} title="Clear information" body="This website does not currently track referrals, partner activity or commissions."/></div>
    </div></section>
  </MarketingShell>;
}