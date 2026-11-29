import Link from "next/link";
import { ArrowRight, ArrowUpRight, BarChart3, BellRing, CalendarDays, Check, ChevronRight, Globe2, LayoutGrid, LineChart, Menu, ShieldCheck, Smartphone, Sparkles, TrendingUp, Wallet, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { MarketExplorer, MarketPulseRail, SmartToolsSuite, LearningHub, DemoDashboard } from "@/components/zuperior-portal";

const nav=[
  {label:"Trading",href:"/terminal/"},
  {label:"Dashboard",href:"/dashboard/"},
  {label:"Markets",href:"/markets/"},
  {label:"Platforms",href:"/platforms/"},
  {label:"Tools",href:"/tools/"},
  {label:"Academy",href:"/academy/"},
  {label:"Partners",href:"/partners/"},
];
export function MarketingShell({children,active}:{children:ReactNode;active?:string}){
  return <div className="marketing-site">
    <header className="marketing-header">
      <Link href="/" className="marketing-logo" aria-label="Zuperior home">
        <span className="marketing-logo-mark"><Zap size={20} fill="currentColor"/></span>
        <span><b>ZUPERIOR</b><small>THINK SUPERIOR. TRADE ZUPERIOR.</small></span>
      </Link>
      <nav className="marketing-nav">
        {nav.map(n=><Link key={n.href} href={n.href} className={active===n.label?"active":""}>{n.label}</Link>)}
      </nav>
      <div className="marketing-header-actions">
        <Link href="/demo-trading/" className="header-secondary">Demo Account</Link><Link href="/contact/" className="header-secondary">Contact</Link>
        <Link href="/terminal/" className="header-cta">Open Terminal <ArrowUpRight size={14}/></Link>
      </div>
      <details className="marketing-mobile-menu">
        <summary aria-label="Open menu"><Menu size={21}/></summary>
        <div className="marketing-mobile-menu-list">
          {nav.map(n=><Link key={n.href} href={n.href}>{n.label}</Link>)}
          <Link href="/demo-trading/">Demo Account</Link>
          <Link href="/terminal/">Open Terminal</Link>
        </div>
      </details>
    </header>
    {children}
    <footer className="marketing-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="marketing-logo"><span className="marketing-logo-mark"><Zap size={19} fill="currentColor"/></span><span><b>ZUPERIOR</b><small>THINK SUPERIOR. TRADE ZUPERIOR.</small></span></Link>
          <p>Explore global markets, practise with virtual funds and build confidence with a modern trading workspace.</p>
          <span className="footer-demo-note">Independent demo recreation · Virtual funds only</span>
        </div>
        <div className="footer-col"><b>Explore</b><Link href="/markets/">Markets</Link><Link href="/platforms/">Platforms</Link><Link href="/why-zuperior/">Why Zuperior</Link></div>
        <div className="footer-col"><b>Tools</b><Link href="/tools/">Trading Calculators</Link><Link href="/tools/economic-calendar/">Economic Calendar</Link><Link href="/terminal/">Web Terminal</Link></div>
        <div className="footer-col"><b>Accounts</b><Link href="/demo-trading/">Demo Account</Link><Link href="/terminal/">Start Demo Trading</Link><Link href="/partners/">Partners</Link><Link href="/contact/">Contact</Link></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Zuperior Demo Experience</span><span>Market prices may be delayed. Trading is simulated; no real funds or broker orders.</span><div className="footer-legal-links"><a href="https://www.zuperior.com/terms-and-conditions" target="_blank" rel="noreferrer">Terms</a><a href="https://www.zuperior.com/privacy-policies" target="_blank" rel="noreferrer">Privacy</a><a href="https://www.zuperior.com/disclosure-notice" target="_blank" rel="noreferrer">Risk Disclosure</a><Link href="/contact/">Support <ArrowUpRight size={12}/></Link></div></div>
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

export function HomePage(){
  return <MarketingShell active="Trading">
    <main className="premium-home">
      <section className="premium-hero">
        <div className="marketing-container premium-hero-grid">
          <div className="premium-hero-copy">
            <span className="premium-kicker"><i/> THE NEXT-GENERATION TRADING WORKSPACE</span>
            <h1>See the market.<br/><em>Own your process.</em></h1>
            <p>Research global instruments, chart with precision and manage every virtual position from one focused trading environment.</p>
            <div className="premium-hero-actions"><Link href="/demo-trading/" className="header-cta large">Start with $10,000 demo <ArrowUpRight size={16}/></Link><Link href="/terminal/" className="premium-secondary-link">Explore the terminal <ArrowRight size={15}/></Link></div>
            <div className="premium-proof-row"><span><Check size={14}/> 123 market instruments</span><span><Check size={14}/> TradingView-powered charts</span><span><Check size={14}/> Virtual funds only</span></div>
          </div>
          <div className="premium-hero-visual">
            <div className="hero-dashboard-window">
              <div className="hero-window-header"><div><i/><i/><i/></div><span>ZUPERIOR / PORTFOLIO OVERVIEW</span><b>DEMO ENVIRONMENT</b></div>
              <div className="hero-window-content">
                <div className="hero-window-balance"><div><small>ACCOUNT EQUITY</small><b>$10,000.00</b><span><i/> VIRTUAL ACCOUNT · USD</span></div><div className="hero-window-icon"><Zap size={21}/></div></div>
                <div className="hero-window-chart">
                  <div className="hero-chart-copy"><span>PORTFOLIO OVERVIEW</span><b>Performance at a glance</b></div>
                  <svg viewBox="0 0 540 180" preserveAspectRatio="none" aria-label="Illustrative portfolio chart">
                    <defs><linearGradient id="premium-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a78cf2" stopOpacity=".34"/><stop offset="1" stopColor="#a78cf2" stopOpacity="0"/></linearGradient></defs>
                    {[35,75,115,155].map(y=><line key={y} x1="0" x2="540" y1={y} y2={y} stroke="#98a2bf" strokeOpacity=".13" strokeDasharray="3 6"/>)}
                    <path d="M0 142 C30 135 34 120 62 128 S101 141 124 106 S167 90 185 108 S221 119 242 91 S280 50 302 67 S341 95 362 73 S394 85 417 55 S454 37 476 43 S513 21 540 16 L540 180 L0 180Z" fill="url(#premium-chart-fill)"/>
                    <path d="M0 142 C30 135 34 120 62 128 S101 141 124 106 S167 90 185 108 S221 119 242 91 S280 50 302 67 S341 95 362 73 S394 85 417 55 S454 37 476 43 S513 21 540 16" fill="none" stroke="#b59bf8" strokeWidth="3" strokeLinecap="round"/>
                    <circle cx="540" cy="16" r="5" fill="#d6c8ff" stroke="#a78cf2" strokeWidth="3"/>
                  </svg>
                  <div className="hero-chart-axis"><span>SESSION OPEN</span><span>MARKET CLOSE</span></div>
                </div>
                <div className="hero-window-metrics"><div><small>OPEN POSITIONS</small><b>0</b></div><div><small>FREE MARGIN</small><b>$10,000.00</b></div><div><small>RISK STATUS</small><b className="hero-risk-ok"><i/> READY</b></div></div>
                <div className="hero-window-bottom"><span><i/> DEMO SESSION CONNECTED</span><Link href="/dashboard/">Open workspace <ArrowUpRight size={12}/></Link></div>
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
          <div className="premium-section-heading"><span className="portal-eyebrow">A BETTER WAY TO TRADE</span><h2>One workspace.<br/><em>Every decision connected.</em></h2><p>Go from scanning instruments to analysing charts, placing a demo order and reviewing your process—without juggling disconnected tools.</p></div>
          <div className="premium-bento-grid">
            <Link href="/dashboard/" className="premium-bento-card bento-dashboard"><div className="premium-bento-top"><span>01 / CONTROL CENTRE</span><Wallet size={18}/></div><h3>Your trading<br/><em>dashboard.</em></h3><p>Track virtual equity, free margin, open exposure and recent activity in one clean overview.</p><div className="bento-dashboard-preview"><div><small>DEMO EQUITY</small><b>$10,000.00</b></div><div className="bento-mini-chart"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div><span className="premium-bento-link">Open dashboard <ArrowUpRight size={14}/></span></Link>
            <Link href="/terminal/" className="premium-bento-card bento-terminal"><div className="premium-bento-top"><span>02 / PRO TERMINAL</span><LineChart size={18}/></div><h3>Analyse with<br/><em>more context.</em></h3><p>Multi-chart layouts, searchable markets and a compact order ticket built for focus.</p><div className="bento-chart-art"><div className="bento-candles">{Array.from({length:23},(_,i)=><i key={i} className={i%4===1?"down":""} style={{height:(19+((i*23)%65))+"%"}}/>)}</div><span>EURUSD · 1H</span></div><span className="premium-bento-link">Enter terminal <ArrowUpRight size={14}/></span></Link>
            <Link href="/dashboard/performance/" className="premium-bento-card bento-journal"><div className="premium-bento-top"><span>03 / PERFORMANCE</span><Activity size={18}/></div><h3>Learn from<br/><em>every position.</em></h3><p>Measure wins, losses, realised P/L and your equity progression with a trade journal.</p><div className="bento-journal-preview"><span>WIN RATE</span><b>—</b><small>Build your own history</small></div><span className="premium-bento-link">Review performance <ArrowUpRight size={14}/></span></Link>
            <Link href="/tools/" className="premium-bento-card bento-tools"><div className="premium-bento-top"><span>04 / SMART TOOLS</span><SlidersHorizontal size={18}/></div><h3>Calculate before<br/><em>you commit.</em></h3><p>Position sizing, risk planning, currency conversion and third-party technical context.</p><div className="bento-tool-pills"><span>Risk</span><span>FX rates</span><span>Technical view</span></div><span className="premium-bento-link">Explore tools <ArrowUpRight size={14}/></span></Link>
          </div>
        </div>
      </section>

      <section className="premium-section premium-markets-section">
        <div className="marketing-container">
          <div className="premium-heading-row"><div><span className="portal-eyebrow">GLOBAL MARKET ACCESS</span><h2>One search.<br/><em>123 ways to explore.</em></h2><p>Discover Forex, stocks, indices, commodities and crypto through a single searchable market catalogue.</p></div><Link href="/markets/" className="header-cta">Explore all instruments <ArrowUpRight size={14}/></Link></div>
          <MarketExplorer/>
        </div>
      </section>

      <section className="premium-section premium-tools-section">
        <div className="marketing-container premium-tools-grid">
          <div className="premium-tools-copy"><span className="portal-eyebrow">THE ZUPERIOR EDGE</span><h2>Better preparation.<br/><em>Clearer decisions.</em></h2><p>Use practical calculators, currency references and independent market context to understand the numbers before opening a demo position.</p><div className="premium-tool-list"><span><Check size={14}/> Risk sizing from equity and stop distance</span><span><Check size={14}/> Indicative FX conversion through USD</span><span><Check size={14}/> TradingView technical and news embeds</span></div><Link href="/tools/" className="header-cta large">Open smart tools <ArrowUpRight size={15}/></Link></div>
          <div className="premium-tools-cards"><Link href="/tools/" className="premium-tool-card"><span><Gauge size={18}/></span><b>Risk calculator</b><small>Set your risk before the order.</small><ArrowUpRight size={14}/></Link><Link href="/tools/" className="premium-tool-card"><span><RefreshCw size={18}/></span><b>Currency converter</b><small>Reference indicative FX rates.</small><ArrowUpRight size={14}/></Link><Link href="/tools/economic-calendar/" className="premium-tool-card"><span><Clock size={18}/></span><b>Economic calendar</b><small>Follow scheduled market events.</small><ArrowUpRight size={14}/></Link><Link href="/tools/" className="premium-tool-card"><span><Activity size={18}/></span><b>Technical snapshot</b><small>Inspect third-party chart studies.</small><ArrowUpRight size={14}/></Link></div>
        </div>
      </section>

      <section className="premium-section premium-learn-section"><div className="marketing-container premium-learn-grid"><div className="premium-learn-art"><div className="learn-art-ring"/><div className="learn-art-number">01—05</div><BookOpen size={42}/><span>LEARN WITH STRUCTURE</span></div><div><span className="portal-eyebrow">THE LEARNING HUB</span><h2>Understand the market.<br/><em>Respect the risk.</em></h2><p>Short, practical lessons cover market structure, candlesticks, order types, position sizing and trade review. Test your understanding as you go.</p><Link href="/academy/" className="header-cta large">Explore the learning hub <ArrowUpRight size={15}/></Link></div></div></section>

      <section className="premium-final-cta"><div className="marketing-container"><div><span className="portal-eyebrow">READY WHEN YOU ARE</span><h2>Make your next step<br/><em>a more informed one.</em></h2><p>Start in the virtual environment. Explore the terminal, practise with $10,000 in demo funds and review your own decisions.</p></div><div><Link href="/demo-trading/" className="header-cta large">Create your demo workspace <ArrowUpRight size={15}/></Link><small>No real funds. No broker execution. Virtual practice only.</small></div></div></section>
    </main>
  </MarketingShell>;
}

export function MarketsPage(){
  const groups=[
    {title:"Forex",description:"Major and minor currency pairs plus selected crosses.",symbols:["EURUSD","GBPUSD","USDJPY","USDCHF","USDCAD","AUDUSD","NZDUSD","EURGBP","EURJPY","GBPJPY","AUDJPY","USDINR"]},
    {title:"Stocks",description:"Popular global company shares for market exploration.",symbols:["AAPL","MSFT","NVDA","AMZN","GOOGL","META","TSLA","AVGO","AMD","NFLX","JPM","V"]},
    {title:"Commodities",description:"Precious metals, energy and selected agricultural markets.",symbols:["XAUUSD","XAGUSD","USOIL","UKOIL","NATGAS","COPPER","CORN","WHEAT","COFFEE","SUGAR"]},
    {title:"Indices",description:"Major global equity and volatility benchmarks.",symbols:["US30","US500","NAS100","GER40","UK100","JP225","AUS200","HK50","NIFTY50","BANKNIFTY","SENSEX"]},
    {title:"Crypto",description:"Popular digital-asset pairs quoted against the US dollar.",symbols:["BTCUSD","ETHUSD","SOLUSD","XRPUSD","BNBUSD","ADAUSD","DOGEUSD","AVAXUSD","LINKUSD","DOTUSD"]},
  ];
  return <MarketingShell active="Markets"><PageHero eyebrow="MARKET ACCESS" title={<>Explore global<br/><em>markets in one place.</em></>} description="Browse Forex, stocks, commodities, indices and crypto instruments from one demo trading terminal. Available prices may be delayed or indicative." >
    <Link href="/terminal/" className="header-cta large">Open Market Watch <ArrowUpRight size={15}/></Link></PageHero>
    <section className="section-pad"><div className="marketing-container"><SectionHeading eyebrow="EXPLORE MARKETS" title={<>100+ instruments.<br/><em>One trading workspace.</em></>} body="Select a category to explore representative symbols, then open the demo terminal to view the full searchable catalogue."/ >
      <div className="market-groups">{groups.map((g,i)=><div className="market-group" key={g.title}><div className="market-group-head"><div><span>0{i+1}</span><h3>{g.title}</h3></div><p>{g.description}</p></div><div className="symbol-chips">{g.symbols.map(s=><Link href={"/terminal/?symbol="+s} key={s}>{s}<ArrowUpRight size={11}/></Link>)}</div></div>)}</div>
      <div className="notice-strip"><InfoIcon/> Quotes, spreads, contract sizes and leverage are simulated or indicative. They are not exchange or broker execution prices.</div>
    </div></section>
  </MarketingShell>;
}
function InfoIcon(){return <span className="notice-info">i</span>}

export function PlatformsPage(){
  return <MarketingShell active="Platforms"><PageHero eyebrow="TRADING PLATFORMS" title={<>A modern way<br/><em>to trade the markets.</em></>} description="Use the Zuperior-style web terminal with integrated TradingView charts, market watch and account tools. This recreation is demo-only." >
    <Link href="/terminal/" className="header-cta large">Open Web Terminal <ArrowUpRight size={15}/></Link></PageHero>
    <section className="section-pad"><div className="marketing-container platform-page-grid"><div><Eyebrow>PROPRIETARY WEB TERMINAL</Eyebrow><h2>Everything in one<br/><em>trading workspace.</em></h2><p>The terminal brings multi-chart analysis, searchable markets, a configurable order ticket, position management and account metrics together in one responsive workspace.</p><div className="platform-checks"><span><Check size={15}/> TradingView chart embeds</span><span><Check size={15}/> 1 / 2 / 4 / 8 chart layouts</span><span><Check size={15}/> Regular, one-click and risk-calculator modes</span><span><Check size={15}/> Open, pending and closed orders</span><span><Check size={15}/> Price alerts and Kill Switch</span></div><Link href="/terminal/" className="inline-arrow">Launch terminal <ArrowRight size={15}/></Link></div>
      <div className="platform-card"><div className="platform-card-top"><span>WEB TERMINAL</span><span className="platform-card-badge">DEMO</span></div><div className="platform-card-graphic"><div className="fake-sidebar"/><div className="fake-chart"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="fake-ticket"><i/><i/><i/><i/></div></div><div className="platform-card-footer"><b>Built for focused market analysis</b><span>Web · Mobile · Tablet</span></div></div></div>
    </section>
    <section className="section-pad muted-section"><div className="marketing-container"><SectionHeading eyebrow="INTEGRATED TOOLS" title={<>A clearer view of<br/><em>every market move.</em></>} body="Use the chart and market-data experience together with the order controls and account metrics."/ >
      <div className="platform-feature-grid"><FeatureCard icon={LineChart} title="TradingView charts" body="Technical charts with symbol selection, timeframes and built-in chart tools."/><FeatureCard icon={LayoutGrid} title="Multi-chart view" body="Keep up to eight chart panels in a single workspace."/><FeatureCard icon={ShieldCheck} title="Risk controls" body="Estimate position size, monitor margin and pause new orders with Kill Switch."/></div></div></section>
    <section className="section-pad"><div className="marketing-container mt5-note"><div><Eyebrow>OTHER PLATFORMS</Eyebrow><h2>MetaTrader 5</h2><p>The official Zuperior site lists MetaTrader 5 as an available platform. This demo recreation does not connect to an MT5 server or submit broker orders.</p><a className="inline-arrow" href="https://www.metatrader5.com/" target="_blank" rel="noreferrer">Visit MetaTrader 5 <ArrowUpRight size={14}/></a></div><div className="mt5-mark">MT5</div></div></section>
  </MarketingShell>;
}

export function WhyZuperiorPage(){
  return <MarketingShell active="Why Zuperior"><PageHero eyebrow="WHY ZUPERIOR" title={<>Made for a more<br/><em>thoughtful trading workflow.</em></>} description="A focused trading environment brings market visibility, charting and risk controls into one place." >
    <Link href="/terminal/" className="header-cta large">Explore the Terminal <ArrowUpRight size={15}/></Link></PageHero>
    <section className="section-pad"><div className="marketing-container"><SectionHeading eyebrow="THE ZUPERIOR APPROACH" title={<>Clarity. Control.<br/><em>Better preparation.</em></>} body="The official Zuperior experience highlights a web terminal, a broad market catalogue, smart tools and behaviour-focused trading controls."/ >
      <div className="why-grid"><FeatureCard icon={TrendingUp} title="Markets across asset classes" body="A single market list covering Forex, stocks, indices, commodities and crypto."/><FeatureCard icon={LineChart} title="Chart-led workflow" body="Integrated TradingView charting designed around multi-market analysis."/><FeatureCard icon={ShieldCheck} title="Kill Switch" body="Pause new demo orders with a single action when you need to regain control."/><FeatureCard icon={BellRing} title="Risk awareness" body="Estimate position sizing and keep account equity, free margin and open positions visible."/></div>
    </div></section>
    <section className="section-pad muted-section"><div className="marketing-container"><div className="why-statement"><div className="why-statement-bolt"><Zap size={34} fill="currentColor"/></div><div><Eyebrow>THINK SUPERIOR. TRADE ZUPERIOR.</Eyebrow><h2>Make preparation<br/><em>part of every trade.</em></h2><p>Practise in a virtual account, review your decisions and become comfortable with the terminal before using any real-money platform elsewhere.</p><Link href="/demo-trading/" className="header-cta large">Try Demo Trading <ArrowUpRight size={15}/></Link></div></div></div></section>
  </MarketingShell>;
}

export function DemoTradingPage(){
  return <MarketingShell><PageHero eyebrow="ZUPERIOR DEMO LAB" title={<>Practise with virtual<br/><em>money. Learn with confidence.</em></>} description="Explore the trading terminal with a virtual $10,000 starting balance. Practise market and pending orders, inspect your positions and use risk controls without real funds." >
    <Link href="/terminal/" className="header-cta large">Open Demo Account <ArrowUpRight size={15}/></Link></PageHero>
    <section className="section-pad"><div className="marketing-container"><div className="demo-benefit-grid"><FeatureCard icon={Wallet} title="$10,000 virtual balance" body="Start your demo experience with a virtual account balance."/><FeatureCard icon={ShieldCheck} title="No financial risk" body="Orders and profit/loss are simulated. No deposit or withdrawal is possible."/><FeatureCard icon={Sparkles} title="Strategy tryouts" body="Practise different market ideas and review your order history."/><FeatureCard icon={LineChart} title="Live-style charts" body="TradingView chart embeds with timeframes and analysis tools."/></div>
      <div className="demo-start-card"><div><Eyebrow>YOUR DEMO ACCOUNT</Eyebrow><h2>$10,000 <span>USD virtual</span></h2><p>Open the terminal and a demo account is created automatically in your browser session.</p></div><Link href="/terminal/" className="header-cta large">Start Demo Trading <ArrowUpRight size={15}/></Link></div>
    </div></section>
  </MarketingShell>;
}

export function ContactPage(){
  return <MarketingShell><PageHero eyebrow="CONTACT" title={<>We’re here to<br/><em>help you get started.</em></>} description="Questions about the demo terminal, market data or a technical issue? Reach out using the contact details below."/>
    <section className="section-pad"><div className="marketing-container contact-grid"><div><Eyebrow>SUPPORT</Eyebrow><h2>Talk to the<br/><em>Zuperior team.</em></h2><p>This demo recreation is independently hosted. For issues with the demo website, use the repository link; for official Zuperior enquiries, use the official contact details.</p><div className="contact-card"><span>OFFICIAL ZUPERIOR EMAIL</span><a href="mailto:info@zuperior.com">info@zuperior.com <ArrowUpRight size={13}/></a><span>OFFICIAL WEBSITE</span><a href="https://www.zuperior.com/" target="_blank" rel="noreferrer">zuperior.com <ArrowUpRight size={13}/></a></div></div><div className="contact-card contact-repo"><div className="contact-symbol"><Zap size={21}/></div><h3>Website support</h3><p>Report a bug or review the source code for this demo replica.</p><a href="https://github.com/s44910470-ctrl/Trading-challange/issues" target="_blank" rel="noreferrer" className="header-cta">Open GitHub Issues <ArrowUpRight size={14}/></a></div></div></section>
  </MarketingShell>;
}


export function PartnersPage(){
  const tiers=[
    {name:"Common",standard:"20%",pro:"17%",qualification:"0–15M USD",clients:"0+"},
    {name:"Advanced",standard:"25%",pro:"17%",qualification:"15–30M USD",clients:"1+"},
    {name:"Bronze",standard:"33%",pro:"18%",qualification:"30–150M USD",clients:"3+"},
    {name:"Silver",standard:"35%",pro:"20%",qualification:"150–450M USD",clients:"5+"},
    {name:"Gold",standard:"37%",pro:"22%",qualification:"450–900M USD",clients:"8+"},
    {name:"Brilliant",standard:"40%",pro:"25%",qualification:"900M+ USD",clients:"10+"},
  ];
  return <MarketingShell><PageHero eyebrow="INTRODUCING BROKER PROGRAM" title="Grow with the Zuperior partner network." description="Explore the published partner tier structure and learn more about the official Introducing Broker programme.">
    <a href="https://partner.zuperior.com/" target="_blank" rel="noreferrer" className="header-cta large">Open Official Partner Portal <ArrowUpRight size={15}/></a></PageHero>
    <section className="section-pad"><div className="marketing-container"><SectionHeading eyebrow="PARTNER TIERS" title="A structured path for partner growth." body="The following tier information is reproduced from Zuperior’s public partner page. Qualification and commission terms are subject to the official programme rules."/>
      <div className="partner-tier-grid">{tiers.map((tier,i)=><div className="partner-tier-card" key={tier.name}><span className="partner-tier-number">0{i+1}</span><h3>{tier.name}</h3><div className="partner-rate"><b>{tier.standard}</b><small>Standard</small></div><div className="partner-rate secondary"><b>{tier.pro}</b><small>Pro</small></div><div className="partner-tier-meta"><span>Qualification <b>{tier.qualification}</b></span><span>Clients <b>{tier.clients}</b></span></div></div>)}</div>
      <div className="notice-strip"><InfoIcon/> This demo recreation does not issue referral links, track partner activity or pay commissions. Partner applications and current terms are handled by the official Zuperior Partner Portal.</div>
    </div></section>
    <section className="section-pad muted-section"><div className="marketing-container partner-steps"><SectionHeading eyebrow="HOW THE PROGRAMME WORKS" title="Three steps to becoming a partner."/><div className="partner-step-list"><div><span>01</span><b>Apply as a Partner</b><p>Use the official partner portal to submit an application.</p></div><div><span>02</span><b>Refer Traders</b><p>Approved partners receive their official referral tools through the partner platform.</p></div><div><span>03</span><b>Track Programme Activity</b><p>Commission reporting and eligibility are managed by the official partner portal.</p></div></div><a href="https://partner.zuperior.com/" target="_blank" rel="noreferrer" className="header-cta large">Visit Partner Portal <ArrowUpRight size={15}/></a></div></section>
  </MarketingShell>;
}
