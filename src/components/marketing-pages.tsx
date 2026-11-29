import Link from "next/link";
import { ArrowRight, ArrowUpRight, BarChart3, BellRing, CalendarDays, Check, ChevronRight, Globe2, LayoutGrid, LineChart, Menu, ShieldCheck, Smartphone, Sparkles, TrendingUp, Wallet, Zap } from "lucide-react";
import type { ReactNode } from "react";

const nav=[
  {label:"Trading",href:"/terminal/"},
  {label:"Markets",href:"/markets/"},
  {label:"Platforms",href:"/platforms/"},
  {label:"Tools",href:"/tools/"},
  {label:"Economic Calendar",href:"/tools/economic-calendar/"},
  {label:"Partners",href:"/partners/"},
  {label:"Why Zuperior",href:"/why-zuperior/"},
  {label:"Contact",href:"/contact/"},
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
        <Link href="/demo-trading/" className="header-secondary">Demo Account</Link>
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
    <main>
      <section className="home-hero">
        <div className="marketing-container home-hero-grid">
          <div className="home-hero-copy"><Eyebrow>YOUR MARKETS. YOUR EDGE.</Eyebrow><h1>Think Superior.<br/><em>Trade Zuperior.</em></h1><p>One trading experience for global markets, powerful charting and smarter risk control. Start with a demo account and explore the terminal with virtual funds.</p>
            <div className="hero-actions"><Link href="/terminal/" className="header-cta large">Start Demo Trading <ArrowUpRight size={16}/></Link><Link href="/markets/" className="hero-text-link">Explore the markets <ArrowRight size={15}/></Link></div>
            <div className="home-proof"><span><Check size={14}/> Virtual $10,000 demo balance</span><span><Check size={14}/> 100+ market instruments</span><span><Check size={14}/> No real funds required</span></div>
          </div>
          <div className="home-terminal-preview">
            <div className="preview-top"><div><i className="preview-live"/> ZUPERIOR WEB TERMINAL</div><span>DEMO · USD</span></div>
            <div className="preview-account"><div><small>ACCOUNT EQUITY</small><b>$10,000.00</b><em>+0.00% <span>DEMO FUNDS</span></em></div><div className="preview-account-icon"><Wallet size={23}/></div></div>
            <div className="preview-chart-title"><div><b>XAUUSD</b><small>Gold / US Dollar</small></div><span>1H <ChevronRight size={12}/></span></div>
            <div className="preview-chart">
              <div className="preview-chart-lines"/>
              <div className="preview-chart-candles">{Array.from({length:32},(_,i)=><i key={i} className={i%5===1||i%7===0?"down":""} style={{height:(17+((i*29)%57))+"%",marginBottom:((i*13)%12)+"%"}}/>)}</div>
              <div className="preview-price-line"><span>2,653.90</span></div>
            </div>
            <div className="preview-quotes"><div><small>SELL</small><b className="sell">2,653.72</b></div><div><small>BUY</small><b className="buy">2,654.08</b></div></div>
            <div className="preview-footer"><span><i/> Market data is indicative</span><span>TradingView Charts</span></div>
            <div className="preview-orbit orbit-one"/><div className="preview-orbit orbit-two"/>
          </div>
        </div>
        <div className="hero-bottom-line"><span>FOREX</span><span>INDICES</span><span>STOCKS</span><span>COMMODITIES</span><span>CRYPTO</span></div>
      </section>

      <section className="home-account-section section-pad">
        <div className="marketing-container account-grid">
          <div><Eyebrow>CHOOSE YOUR ACCOUNT</Eyebrow><h2>Start with a demo.<br/><em>Build with confidence.</em></h2><p>Explore the terminal with virtual funds, practise order placement and review your trading decisions without risking real money.</p><Link href="/demo-trading/" className="inline-arrow">Explore Demo Account <ArrowRight size={15}/></Link></div>
          <div className="demo-account-card"><div className="demo-card-top"><span>RECOMMENDED TO EXPLORE</span><span className="demo-card-mark"><Zap size={16}/></span></div><h3>Demo Account</h3><div className="demo-balance"><b>$10,000</b><span>virtual starting balance</span></div><div className="demo-card-list"><span><Check size={14}/> Virtual balance, no deposit</span><span><Check size={14}/> Forex, indices, stocks and commodities</span><span><Check size={14}/> Market and pending order practice</span><span><Check size={14}/> TradingView chart workspace</span></div><Link href="/terminal/" className="header-cta large full">Open Demo Terminal <ArrowUpRight size={15}/></Link><small>Simulated environment only. No live execution.</small></div>
        </div>
      </section>

      <section className="section-pad markets-preview-section">
        <div className="marketing-container"><SectionHeading eyebrow="GLOBAL MARKETS" title={<>One place. <em>100+ instruments.</em></>} body="Browse a broad selection of Forex pairs, stocks, indices, commodities and digital assets from one market watch."/ >
          <div className="market-category-grid">
            <FeatureCard icon={Globe2} title="Forex" body="Major, minor and cross currency pairs from global markets." href="/markets/"/>
            <FeatureCard icon={TrendingUp} title="Stocks" body="Explore leading companies and stock-market instruments." href="/markets/"/>
            <FeatureCard icon={BarChart3} title="Indices" body="Follow major benchmark indices and regional markets." href="/markets/"/>
            <FeatureCard icon={Sparkles} title="Commodities & Crypto" body="Gold, silver, energy, agricultural products and crypto assets." href="/markets/"/>
          </div>
          <div className="section-end-link"><Link href="/markets/" className="inline-arrow">View all markets <ArrowRight size={15}/></Link></div>
        </div>
      </section>

      <section className="home-platform-section section-pad">
        <div className="marketing-container platform-showcase">
          <div className="platform-showcase-copy"><Eyebrow>BUILT FOR MODERN TRADERS</Eyebrow><h2>Chart. Analyse.<br/><em>Execute with control.</em></h2><p>Bring TradingView charting, market watch, order management and account metrics into a single demo trading workspace.</p><div className="showcase-points"><span><LayoutGrid size={16}/> Multi-chart layouts up to 8 panels</span><span><BellRing size={16}/> Price alerts and position management</span><span><ShieldCheck size={16}/> One-tap Kill Switch</span></div><Link href="/terminal/" className="header-cta large">Explore Web Terminal <ArrowUpRight size={15}/></Link></div>
          <div className="platform-showcase-visual"><div className="showcase-monitor"><div className="monitor-bar"><span/><span/><span/><b>EURUSD · 1H</b></div><div className="monitor-chart"><div className="monitor-grid"/><svg viewBox="0 0 520 255" preserveAspectRatio="none"><path d="M0 205 C30 197 40 160 66 176 S108 199 127 156 S166 140 183 162 S220 105 246 127 S288 170 309 130 S346 95 366 114 S401 84 420 92 S465 41 520 30" fill="none" stroke="#9e83f0" strokeWidth="3"/><path d="M0 205 C30 197 40 160 66 176 S108 199 127 156 S166 140 183 162 S220 105 246 127 S288 170 309 130 S346 95 366 114 S401 84 420 92 S465 41 520 30 L520 255 L0 255Z" fill="url(#area)" opacity=".22"/><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#9578eb"/><stop offset="1" stopColor="#9578eb" stopOpacity="0"/></linearGradient></defs></svg></div><div className="monitor-bottom"><span>WATCHLIST</span><span>POSITIONS</span><span>ORDERS</span><span>ALERTS</span></div></div><div className="showcase-floating"><span>DEMO EQUITY</span><b>$10,000.00</b><em>Virtual account</em></div></div>
        </div>
      </section>

      <section className="section-pad tools-preview-section"><div className="marketing-container"><SectionHeading eyebrow="ZUPERIOR SMART TOOLS" title={<>Plan your trade.<br/><em>Manage your risk.</em></>} body="Access the practical tools traders use to calculate position sizes, understand potential outcomes and stay aware of market-moving events."/ >
        <div className="tools-grid"><FeatureCard icon={BarChart3} title="Trading Calculator" body="Estimate pip value, margin and potential profit or loss before a demo order." href="/tools/"/><FeatureCard icon={ShieldCheck} title="Risk Management" body="Calculate position size from account equity, risk percentage and stop distance." href="/tools/"/><FeatureCard icon={CalendarDays} title="Economic Calendar" body="Follow scheduled events and announcements using a TradingView calendar." href="/tools/economic-calendar/"/></div>
      </div></section>

      <section className="home-killswitch-section"><div className="marketing-container kill-feature"><div className="kill-feature-icon"><ShieldCheck size={30}/></div><div><Eyebrow>DISCIPLINE BUILT IN</Eyebrow><h2>One tap to <em>pause trading.</em></h2><p>The Kill Switch pauses new demo orders when you need to step back. Existing open positions remain visible so you can manage them.</p></div><Link href="/terminal/" className="inline-arrow">Try Kill Switch <ArrowRight size={15}/></Link></div></section>

      <section className="section-pad home-faq-section"><div className="marketing-container faq-layout"><SectionHeading eyebrow="QUESTIONS" title={<>A clearer way<br/><em>to get started.</em></>}/><div className="faq-list">
        <details><summary>Is this a live brokerage account?<ChevronRight size={16}/></summary><p>No. This project is a demo-only trading experience. Balances, orders and profit/loss are virtual and cannot be deposited or withdrawn.</p></details>
        <details><summary>What markets are available?<ChevronRight size={16}/></summary><p>The market catalogue includes Forex, stocks, indices, commodities and crypto instruments. Quote availability depends on the external data source.</p></details>
        <details><summary>Can I use TradingView charts?<ChevronRight size={16}/></summary><p>Yes. The web terminal uses embedded TradingView charts for visual market analysis.</p></details>
        <details><summary>Can I trade from my phone?<ChevronRight size={16}/></summary><p>The terminal layout adapts to mobile screens, with a compact order ticket and mobile navigation.</p></details>
      </div></div></section>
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
