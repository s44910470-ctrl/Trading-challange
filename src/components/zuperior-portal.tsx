"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen, Building2, ChartCandlestick, Coins, Globe2, LayoutGrid,
  Check, ChevronDown, ChevronRight, CircleHelp, Clock, Download,
  ExternalLink, Filter, Gauge, LineChart, Pause, Play, Plus, RefreshCw,
  Search, Shield, ShieldAlert, SlidersHorizontal, Sparkles, Star,
  TrendingDown, TrendingUp, Wallet, X, Zap
} from "lucide-react";
import { TradingCalculators } from "@/components/trading-tools";

const SUPABASE_URL=(process.env.NEXT_PUBLIC_SUPABASE_URL||"").replace(/\/$/,"");
const API_KEY=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"";
const API_URL=SUPABASE_URL+"/functions/v1/zuperior-terminal";
const DEFAULT_SYMBOLS=["EURUSD","GBPUSD","USDJPY","XAUUSD","BTCUSD","ETHUSD","NAS100","NIFTY50"];

type PInstrument={symbol:string;name:string;category:string;precision:number;leverage:number;contractSize:number;quoteCurrency:string;conversionSymbol?:string;conversionInverted?:boolean};
type PQuote={symbol:string;mid:number;bid:number|null;ask:number|null;spread:number|null;source:string;provider:string;data_quality:"live"|"delayed"|"closed"|"stale";currency:string;market_state:string;execution_available:boolean;price_as_of:string;received_at:string;is_stale:boolean;change_percent:number|null;day_high:number|null;day_low:number|null;volume:number|null};
type POrder={id:string;symbol:string;side:"BUY"|"SELL";order_type:"MARKET"|"LIMIT"|"STOP";status:"open"|"pending"|"closed"|"cancelled";lots:number;entry_price:number|null;trigger_price:number|null;exit_price:number|null;stop_loss:number|null;take_profit:number|null;realized_profit:number|null;floating_pnl:number|null;current_price:number|null;margin_used:number;created_at:string;opened_at:string|null;closed_at:string|null};
type PAccount={display_name:string;currency:string;balance:number;credit:number;equity:number;free_margin:number;margin:number;margin_level:number;total_pnl:number;floating_pnl:number;trading_paused:boolean;leverage:number};
type PState={account:PAccount;instruments:PInstrument[];quotes:PQuote[];orders:POrder[];closed:POrder[];alerts:any[];preferences:any;market_data:{provider:string;configured:boolean;mode:string;streaming:boolean;quotes_with_execution:number;quotes_loaded:number};server_time:string};
type MarketCategory="All"|"Forex"|"Stocks"|"Commodities"|"Indices"|"Crypto";

const cn=(...v:(string|false|null|undefined)[])=>v.filter(Boolean).join(" ");
const number=(v:number|null|undefined,d=2)=>v==null||!Number.isFinite(v)?"—":Number(v).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const usd=(v:number|null|undefined)=>v==null||!Number.isFinite(v)?"—":new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:2,maximumFractionDigits:2}).format(v);
const pct=(v:number|null|undefined)=>v==null||!Number.isFinite(v)?"—":(v>=0?"+":"")+v.toFixed(2)+"%";
function MarketCategoryIcon({category,size=14}:{category:string;size?:number}){
  const props={size,strokeWidth:1.8};
  if(category==="Forex")return <Globe2 {...props}/>;
  if(category==="Stocks")return <Building2 {...props}/>;
  if(category==="Commodities")return <Coins {...props}/>;
  if(category==="Indices")return <ChartCandlestick {...props}/>;
  if(category==="Crypto")return <Sparkles {...props}/>;
  return <LayoutGrid {...props}/>;
}

function getSessionToken(){
  // Migrate the legacy terminal token first so the journal sees the same positions
  // as the trading terminal instead of silently creating a second paper account.
  let token=window.localStorage.getItem("zuperior-demo-session")||window.localStorage.getItem("zuperior-session")||"";
  if(token.length<32)token=window.crypto.randomUUID().replace(/-/g,"")+window.crypto.randomUUID().replace(/-/g,"");
  window.localStorage.setItem("zuperior-demo-session",token);
  window.localStorage.setItem("zuperior-session",token);
  return token;
}
async function portalApi<T=any>(token:string,action:string,payload:Record<string,unknown>={}):Promise<T>{
  if(!SUPABASE_URL.startsWith("https://")||!API_KEY)throw new Error("Trading workspace backend is not configured.");
  const response=await fetch(API_URL,{
    method:"POST",headers:{"Content-Type":"application/json","apikey":API_KEY,"x-zuperior-session":token},
    body:JSON.stringify({action,...payload}),cache:"no-store"
  });
  const data=await response.json().catch(()=>({error:"Invalid server response"}));
  if(!response.ok)throw new Error(data.error||"Request failed ("+response.status+")");
  return data as T;
}

function useTradingState(symbols:string[]=DEFAULT_SYMBOLS){
  const [token,setToken]=useState("");
  const [state,setState]=useState<PState|null>(null);
  const [loading,setLoading]=useState(true);
  const [refreshing,setRefreshing]=useState(false);
  const [error,setError]=useState("");
  const symbolsKey=symbols.join(",");
  const refresh=useCallback(async()=>{
    if(!token)return;
    setRefreshing(true);
    try{
      const next=await portalApi<PState>(token,"state",{symbols:symbolsKey.split(",")});
      setState(next);setError("");
    }catch(e){setError(e instanceof Error?e.message:"Could not connect to the trading workspace");}
    finally{setLoading(false);setRefreshing(false);}
  },[token,symbolsKey]);
  useEffect(()=>{
    try{setToken(getSessionToken());}
    catch{setError("Enable browser storage to create a trading session.");setLoading(false);}
  },[]);
  useEffect(()=>{
    if(!token)return;
    void refresh();
    const id=window.setInterval(()=>void refresh(),60000);
    return()=>window.clearInterval(id);
  },[token,refresh]);
  const run=useCallback(async(action:string,payload:Record<string,unknown>={})=>{
    if(!token)throw new Error("Trading session is still starting.");
    setError("");
    try{
      const result=await portalApi<any>(token,action,payload);
      if(result.state)setState(result.state);
      else if(action==="state")setState(result as PState);
      return result;
    }catch(e){
      const message=e instanceof Error?e.message:"Trading request failed";
      setError(message);throw e;
    }
  },[token]);
  const quotes=useMemo(()=>new Map((state?.quotes||[]).map(q=>[q.symbol,q])),[state?.quotes]);
  return {token,state,setState,quotes,loading,refreshing,error,refresh,run};
}

export function MarketPulseRail(){
  const {state,quotes,refreshing}=useTradingState(["EURUSD","GBPUSD","USDJPY","XAUUSD","BTCUSD","NAS100","NIFTY50","US30"]);
  const symbols=["EURUSD","XAUUSD","BTCUSD","NAS100","NIFTY50","USDJPY"];
  const precision=(s:string)=>state?.instruments.find(i=>i.symbol===s)?.precision??2;
  return <div className="market-pulse-rail">
    <div className="pulse-label"><span className={cn("pulse-live-dot",!state?.market_data?.configured&&"pulse-warn")}/><b>MARKET PULSE</b><small>{refreshing?"SYNCING":state?.market_data?.configured?"TWELVE DATA":state?.quotes.some(q=>q.provider==="Coinbase Exchange"&&!q.is_stale)?"COINBASE CRYPTO":"DATA FEED LIMITED"}</small></div>
    <div className="pulse-scroll">{symbols.map(symbol=>{
      const q=quotes.get(symbol),p=precision(symbol);
      return <Link href={"/terminal/?symbol="+symbol} key={symbol} className="pulse-item">
        <span>{symbol}</span><b>{q?number(q.mid,p):"—"}</b><small className={q?.is_stale?"stale":""}>{q?.is_stale?"LAST KNOWN":q?.market_state||"QUOTE PENDING"}</small>
      </Link>;
    })}</div>
    <Link href="/markets/" className="pulse-all">All markets <ArrowRight size={12}/></Link>
  </div>;
}

export function MarketExplorer({compact=false}:{compact?:boolean}){
  const {token,state,quotes,loading,refreshing,refresh,run,error}=useTradingState(DEFAULT_SYMBOLS);
  const [search,setSearch]=useState("");
  const [category,setCategory]=useState<MarketCategory>("All");
  const [sort,setSort]=useState<"featured"|"symbol"|"price">("featured");
  const [watchOnly,setWatchOnly]=useState(false);
  const [busy,setBusy]=useState<string|null>(null);
  const [page,setPage]=useState(0);
  const pageSize=compact?8:25;
  const categories:MarketCategory[]=["All","Forex","Stocks","Commodities","Indices","Crypto"];
  const favorites=state?.preferences?.watchlist_symbols||[];
  const featured=["EURUSD","GBPUSD","USDJPY","XAUUSD","XAGUSD","BTCUSD","ETHUSD","NAS100","US30","US500","NIFTY50","USDINR","SOLUSD","SENSEX"];
  const coinbaseActive=Boolean(state?.quotes.some(q=>q.provider==="Coinbase Exchange"&&!q.is_stale));
  const results=useMemo(()=>{
    let items=(state?.instruments||[]) as PInstrument[];
    const q=search.trim().toLowerCase();
    if(category!=="All")items=items.filter(i=>i.category===category);
    if(watchOnly)items=items.filter(i=>favorites.includes(i.symbol));
    if(q)items=items.filter(i=>i.symbol.toLowerCase().includes(q)||i.name.toLowerCase().includes(q)||i.category.toLowerCase().includes(q));
    if(sort==="symbol")items=[...items].sort((a,b)=>a.symbol.localeCompare(b.symbol));
    else if(sort==="price")items=[...items].sort((a,b)=>(quotes.get(b.symbol)?.mid||0)-(quotes.get(a.symbol)?.mid||0));
    else items=[...items].sort((a,b)=>(featured.indexOf(a.symbol)<0?999:featured.indexOf(a.symbol))-(featured.indexOf(b.symbol)<0?999:featured.indexOf(b.symbol)));
    return items;
  },[state?.instruments,search,category,watchOnly,favorites,sort,quotes]);
  useEffect(()=>{setPage(0);},[search,category,watchOnly]);
  const pageCount=Math.max(1,Math.ceil(results.length/pageSize));
  const shownResults=results.slice(page*pageSize,(page+1)*pageSize);
  const pageSymbolKey=shownResults.map(i=>i.symbol).join(",");
  useEffect(()=>{
    if(!token||!pageSymbolKey)return;
    const symbols=[...new Set([...DEFAULT_SYMBOLS,...pageSymbolKey.split(",")])];
    void run("state",{symbols});
    const id=window.setInterval(()=>void run("state",{symbols}),60000);
    return()=>window.clearInterval(id);
  },[token,pageSymbolKey,run]);
  const toggleFavorite=async(symbol:string)=>{
    if(!state)return;setBusy(symbol);
    const next=favorites.includes(symbol)?favorites.filter((x:string)=>x!==symbol):[...favorites,symbol];
    try{await run("save_preferences",{watchlist_symbols:next,active_symbol:state.preferences.active_symbol,timeframe:state.preferences.timeframe,chart_layout:state.preferences.chart_layout,chart_slots:state.preferences.chart_slots,order_mode:state.preferences.order_mode});}
    finally{setBusy(null);}
  };
  return <section className="market-explorer">
    <div className="market-explorer-head">
      <div><span className="portal-eyebrow">MARKET DISCOVERY</span><h2>Find your next <em>market.</em></h2><p>Search the full catalogue, build your watchlist and jump directly into the trading terminal.</p></div>
      <div className="market-explorer-meta"><b>{state?.instruments.length||"—"}</b><span>available instruments</span><button onClick={()=>void refresh()}><RefreshCw size={13}/> {refreshing?"Updating":"Refresh quotes"}</button></div>
    </div>
    <div className={cn("market-data-connection-banner",state?.market_data?.configured||coinbaseActive?"configured":"not-configured")}><span className="market-data-connection-indicator"/><div><b>{state?.market_data?.configured?"Twelve Data provider configured":coinbaseActive?"Coinbase Exchange crypto feed active":"Live market-data provider not connected"}</b><small>{state?.market_data?.configured?"REST snapshots · "+(state.market_data.streaming?"streaming enabled":"no WebSocket stream")+" · "+state.market_data.quotes_with_execution+" quotes with bid/ask":coinbaseActive?"Public Coinbase Exchange bid/ask for supported crypto pairs · add TWELVE_DATA_API_KEY for FX, gold, indices and stocks.":"Add TWELVE_DATA_API_KEY to Supabase Edge Function secrets for FX, gold, indices and stocks. Crypto pairs use the public Coinbase Exchange feed where listed."}</small></div><span className="market-data-mode-tag">{state?.market_data?.configured?"SNAPSHOT MODE":coinbaseActive?"CRYPTO ONLY":"NOT CONNECTED"}</span></div>
    <div className="market-explorer-toolbar">
      <label className="market-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by symbol, name or asset class…"/><kbd>/</kbd></label>
      <button className={cn("watch-only-toggle",watchOnly&&"active")} onClick={()=>setWatchOnly(v=>!v)}><Star size={13} fill={watchOnly?"currentColor":"none"}/> Watchlist only</button>
      <select value={sort} onChange={e=>setSort(e.target.value as any)} aria-label="Sort markets"><option value="featured">Featured</option><option value="symbol">A–Z</option><option value="price">Price: high to low</option></select>
    </div>
    <div className="market-filter-tabs">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?"active":""}><MarketCategoryIcon category={c}/>{c}</button>)}</div>
    {error&&<div className="portal-inline-error">{error}</div>}
    <div className="market-explorer-table-wrap">
      <table className="market-explorer-table">
        <thead><tr><th>INSTRUMENT</th><th>ASSET CLASS</th><th>LAST</th><th>CHANGE</th><th>SELL / BID</th><th>BUY / ASK</th><th>SPREAD</th><th>FEED</th><th/></tr></thead>
        <tbody>{shownResults.map(i=>{
          const q=quotes.get(i.symbol),isFav=favorites.includes(i.symbol);
          return <tr key={i.symbol}>
            <td><div className="market-instrument-name"><span className={cn("market-asset-icon","asset-"+i.category.toLowerCase())}><MarketCategoryIcon category={i.category} size={15}/></span><div><b>{i.symbol}</b><small>{i.name}</small></div></div></td>
            <td><span className="market-class-tag">{i.category}</span></td>
            <td className="numeric">{q?number(q.mid,i.precision):"—"}</td>
            <td className={cn("numeric",q?.change_percent==null?"":q.change_percent>=0?"profit":"loss")}>{q?.change_percent==null?"—":pct(q.change_percent)}</td>
            <td className="numeric sell-text">{q?.bid!=null?number(q.bid,i.precision):"—"}</td>
            <td className="numeric buy-text">{q?.ask!=null?number(q.ask,i.precision):"—"}</td>
            <td className="numeric">{q?.spread!=null?number(q.spread,i.precision):"—"}</td>
            <td><span className={cn("feed-status",!q||q.is_stale?"stale":q.data_quality==="closed"?"closed":q.execution_available?"live":"mark-only")}>{!q?"No data":q.is_stale?"Stale":q.execution_available?"Bid/ask":q.data_quality==="closed"?"Market closed":"Mark only"}</span></td>
            <td><div className="market-row-actions"><button className={cn("market-star",isFav&&"active")} disabled={busy===i.symbol} onClick={()=>void toggleFavorite(i.symbol)} aria-label={isFav?"Remove from watchlist":"Add to watchlist"}><Star size={14} fill={isFav?"currentColor":"none"}/></button><Link href={"/terminal/?symbol="+i.symbol} className="market-trade-link">Trade <ArrowUpRight size={12}/></Link></div></td>
          </tr>;
        })}</tbody>
      </table>
      {loading&&!state&&<div className="market-explorer-empty">Loading the market catalogue…</div>}
      {!loading&&results.length===0&&<div className="market-explorer-empty">No instruments match these filters.</div>}
    </div>
    <div className="market-table-foot"><span>Showing {shownResults.length? page*pageSize+1:0}–{Math.min((page+1)*pageSize,results.length)} of {results.length} matching instruments</span><span>Provider timestamps and bid/ask are shown where supplied. No synthetic spreads.</span></div>{!compact&&<div className="market-pagination"><button disabled={page===0} onClick={()=>setPage(p=>Math.max(0,p-1))}>Previous</button><span>Page {page+1} of {pageCount}</span><button disabled={page+1>=pageCount} onClick={()=>setPage(p=>Math.min(pageCount-1,p+1))}>Next</button></div>}{compact&&results.length>shownResults.length&&<div className="market-compact-footer"><Link href="/markets/" className="portal-button ghost">Browse all {state?.instruments.length||123} instruments <ArrowRight size={13}/></Link></div>}
  </section>;
}

function EquityChart({orders}:{orders:POrder[]}){
  const curve=useMemo(()=>{
    const closed=orders.filter(o=>o.status==="closed"&&o.realized_profit!=null).slice().sort((a,b)=>new Date(a.closed_at||a.created_at).getTime()-new Date(b.closed_at||b.created_at).getTime());
    let value=10000;
    const values=[value,...closed.map(o=>(value+=Number(o.realized_profit||0)))];
    return values;
  },[orders]);
  const min=Math.min(...curve),max=Math.max(...curve),spread=Math.max(1,max-min);
  const points=curve.map((v,i)=>{
    const x=12+(i/Math.max(1,curve.length-1))*576;
    const y=128-((v-min)/spread)*102;
    return x.toFixed(1)+","+y.toFixed(1);
  }).join(" ");
  const last=curve[curve.length-1]||10000,first=curve[0]||10000;
  const lastX=curve.length>1?588:12;
  const lastY=128-((last-min)/spread)*102;
  return <div className="equity-chart-wrap">
    <div className="equity-chart-legend"><span><i/> PAPER ACCOUNT EQUITY</span><b className={last>=first?"profit":"loss"}>{usd(last)}</b></div>
    <svg className="equity-chart" viewBox="0 0 600 150" role="img" aria-label="Closed-trade paper equity curve">
      <defs><linearGradient id="equity-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9a83ef" stopOpacity=".28"/><stop offset="1" stopColor="#9a83ef" stopOpacity="0"/></linearGradient></defs>
      {[25,55,85,115].map(y=><line className="equity-chart-gridline" key={y} x1="10" x2="590" y1={y} y2={y} stroke="currentColor" opacity=".11" strokeDasharray="3 5"/>)}
      {curve.length>1&&<polygon key={"area-"+points} className="equity-chart-area" points={"12,136 "+points+" 588,136"} fill="url(#equity-area)"/>}
      {curve.length>1?<g key={"curve-"+points}>
        <polyline className="equity-chart-line" pathLength="1" points={points} fill="none" stroke="#a58af6" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
        <circle className="equity-chart-marker-halo" cx={lastX} cy={lastY} r="10"/>
        <circle className="equity-chart-marker" cx={lastX} cy={lastY} r="4.5"/>
      </g>:<text x="300" y="70" fill="currentColor" fontSize="12" opacity=".55" textAnchor="middle">Close your first paper position to start the curve</text>}
    </svg>
    <div className="equity-chart-axis"><span>START</span><span>{curve.length>1?(curve.length-1)+" closed trades":"NO CLOSED TRADES"}</span><span>NOW</span></div>
  </div>;
}

export function AccountDashboard({view="overview"}:{view?:"overview"|"performance"}){
  const {state,quotes,loading,refreshing,error,refresh,run}=useTradingState(DEFAULT_SYMBOLS);
  const [showTicket,setShowTicket]=useState(false);
  const [symbol,setSymbol]=useState("EURUSD");
  const [side,setSide]=useState<"BUY"|"SELL">("BUY");
  const [lots,setLots]=useState("0.01");
  const [sl,setSl]=useState("");
  const [tp,setTp]=useState("");
  const [toast,setToast]=useState("");
  const [filter,setFilter]=useState("all");
  const [busy,setBusy]=useState(false);
  const [range,setRange]=useState<"all"|"7d"|"30d">("all");
  const orders=state?.orders||[],closed=state?.closed||[];
  const open=orders.filter(o=>o.status==="open"),pending=orders.filter(o=>o.status==="pending");
  const totalClosed=closed.length,wins=closed.filter(o=>(o.realized_profit||0)>0),losses=closed.filter(o=>(o.realized_profit||0)<0);
  const netClosed=closed.reduce((sum,o)=>sum+Number(o.realized_profit||0),0);
  const grossWin=wins.reduce((sum,o)=>sum+Number(o.realized_profit||0),0);
  const grossLoss=Math.abs(losses.reduce((sum,o)=>sum+Number(o.realized_profit||0),0));
  const winRate=totalClosed?wins.length/totalClosed*100:0;
  const profitFactor=grossLoss>0?grossWin/grossLoss:grossWin>0?null:0;
  const avgWin=wins.length?grossWin/wins.length:0,avgLoss=losses.length?grossLoss/losses.length:0;
  const displayedHistory=useMemo(()=>{
    const cutoff=range==="7d"?Date.now()-7*86400000:range==="30d"?Date.now()-30*86400000:0;
    return closed.filter(o=>!cutoff||new Date(o.closed_at||o.created_at).getTime()>=cutoff);
  },[closed,range]);
  const filteredHistory=displayedHistory.filter(o=>filter==="all"|| (filter==="wins"?(o.realized_profit||0)>0:(o.realized_profit||0)<0));
  const show=(message:string)=>{setToast(message);window.setTimeout(()=>setToast(""),3200);};
  const place=async()=>{
    if(!state||state.account.trading_paused)return;
    const amount=Number(lots);
    if(!Number.isFinite(amount)||amount<.01||amount>100){show("Volume must be between 0.01 and 100 lots.");return;}
    setBusy(true);
    try{
      await run("order",{symbol,side,order_type:"MARKET",lots:amount,stop_loss:sl||null,take_profit:tp||null});
      show(side+" "+symbol+" paper position opened.");
      setShowTicket(false);setSl("");setTp("");
    }catch(e){show(e instanceof Error?e.message:"Order was rejected.");}
    finally{setBusy(false);}
  };
  const close=(id:string)=>{void run("close_order",{order_id:id}).then(()=>show("Position closed.")).catch(e=>show(e instanceof Error?e.message:"Unable to close position."));};
  const switchPause=()=>{void run("kill_switch",{paused:!state?.account.trading_paused}).then(()=>show(state?.account.trading_paused?"Trading resumed.":"Kill Switch enabled. New orders paused.")).catch(e=>show(e instanceof Error?e.message:"Could not update trading status."));};
  const reset=()=>{if(!window.confirm("Reset the paper balance to $10,000 and cancel active positions?"))return;void run("reset_demo").then(()=>show("Paper account reset.")).catch(e=>show(e instanceof Error?e.message:"Reset failed."));};
  const exportCSV=()=>{
    const rows=[["Symbol","Side","Lots","Entry","Exit","Realized P/L USD","Closed at"],...filteredHistory.map(o=>[o.symbol,o.side,o.lots,o.entry_price??"",o.exit_price??"",o.realized_profit??"",o.closed_at??""])];
    const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="ahum-patel-oil-trade-history.csv";a.click();URL.revokeObjectURL(url);
  };
  if(loading&&!state)return <div className="portal-loading"><div className="portal-loading-mark"><Zap size={22}/></div><span>Loading your trading workspace…</span></div>;
  if(view==="performance")return <div className="portal-dashboard">
    <div className="portal-dashboard-header"><div><span className="portal-eyebrow">PERFORMANCE STUDIO</span><h1>Your trading, <em>decoded.</em></h1><p>Review your paper-position history. Statistics are based on the 100 most recent closed positions returned by your account.</p></div><div className="portal-head-actions"><button className="portal-button ghost" onClick={()=>void refresh()}><RefreshCw size={14}/> Refresh</button><button className="portal-button primary" onClick={exportCSV}><Download size={14}/> Export CSV</button></div></div>
    {error&&<div className="portal-inline-error">{error}</div>}
    <div className="portal-kpi-grid">
      <Kpi label="CLOSED TRADES" value={String(totalClosed)} note="Available trade history" icon={<Activity size={17}/>} />
      <Kpi label="WIN RATE" value={totalClosed?number(winRate,1)+"%":"—"} note={wins.length+" winners · "+losses.length+" losers"} icon={<Gauge size={17}/>} positive={winRate>=50}/>
      <Kpi label="NET REALIZED P/L" value={usd(netClosed)} note="Closed positions only" icon={<Wallet size={17}/>} positive={netClosed>=0}/>
      <Kpi label="PROFIT FACTOR" value={profitFactor===null?"∞":totalClosed?number(profitFactor,2):"—"} note="Gross wins ÷ gross losses" icon={<TrendingUp size={17}/>} positive={profitFactor===null||profitFactor>=1}/>
    </div>
    <div className="portal-performance-grid">
      <section className="portal-card performance-main-card"><div className="portal-card-header"><div><span className="portal-eyebrow">EQUITY DEVELOPMENT</span><h2>Closed-trade curve</h2></div><span className="portal-card-tag">LAST 100 TRADES</span></div><EquityChart orders={closed}/></section>
      <section className="portal-card performance-stats-card"><span className="portal-eyebrow">TRADE QUALITY</span><h2>Win / loss profile</h2><div className="win-loss-bar"><i style={{width:totalClosed?winRate+"%":"0%"}}/></div><div className="win-loss-labels"><span>{number(winRate,1)}% wins</span><span>{number(100-winRate,1)}% losses / breakeven</span></div><div className="quality-stat"><span>Average winning trade</span><b className="profit">{usd(avgWin)}</b></div><div className="quality-stat"><span>Average losing trade</span><b className="loss">{usd(avgLoss>0?-avgLoss:0)}</b></div><div className="quality-stat"><span>Gross profit</span><b>{usd(grossWin)}</b></div><div className="quality-stat"><span>Gross loss</span><b>{usd(-grossLoss)}</b></div><div className="quality-stat"><span>Account equity</span><b>{usd(state?.account.equity)}</b></div></section>
    </div>
    <section className="portal-card journal-card"><div className="portal-card-header journal-header"><div><span className="portal-eyebrow">TRADE JOURNAL</span><h2>Closed positions</h2></div><div className="journal-controls"><select value={range} onChange={e=>setRange(e.target.value as any)}><option value="all">All available</option><option value="30d">Last 30 days</option><option value="7d">Last 7 days</option></select><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All outcomes</option><option value="wins">Winners only</option><option value="losses">Losers only</option></select></div></div><div className="portal-table-wrap"><table className="portal-table"><thead><tr><th>INSTRUMENT</th><th>SIDE</th><th>VOLUME</th><th>OPEN</th><th>CLOSE</th><th>RESULT</th><th>DATE</th></tr></thead><tbody>{filteredHistory.map(o=><tr key={o.id}><td><b>{o.symbol}</b><small>{o.order_type}</small></td><td className={o.side==="BUY"?"buy-text":"sell-text"}>{o.side}</td><td>{number(o.lots,2)}</td><td>{number(o.entry_price,4)}</td><td>{number(o.exit_price,4)}</td><td className={(o.realized_profit||0)>=0?"profit":"loss"}>{usd(o.realized_profit)}</td><td>{o.closed_at?new Date(o.closed_at).toLocaleString():"—"}</td></tr>)}</tbody></table>{!filteredHistory.length&&<div className="portal-empty-state">No closed trades match this filter yet. Open a paper trade in the terminal to start your journal.</div>}</div></section>
    <div className="portal-footnote"><Shield size={13}/> Paper analytics only. The history view contains up to 100 recent closed positions, not a complete audited statement.</div>
  </div>;

  return <div className="portal-dashboard">
    <div className="portal-dashboard-header"><div><span className="portal-eyebrow">YOUR AHUM PATEL OIL WORKSPACE</span><h1>Good to see you, <em>Trader.</em></h1><p>Your market snapshot, account health and active positions—all in one place.</p></div><div className="portal-head-actions"><span className="portal-status-pill"><i/> PAPER ACCOUNT</span><span className={cn("portal-status-pill",state?.market_data?.configured?"":"provider-required")}><i/> {state?.market_data?.configured?"DATA API CONNECTED":"DATA KEY REQUIRED"}</span><button className="portal-button ghost" onClick={()=>void refresh()}><RefreshCw size={14}/> {refreshing?"Syncing":"Refresh"}</button><Link href="/terminal/" className="portal-button primary">Open Terminal <ArrowUpRight size={14}/></Link></div></div>
    {error&&<div className="portal-inline-error">{error}</div>}
    {toast&&<div className="portal-toast"><Check size={14}/>{toast}<button onClick={()=>setToast("")}><X size={13}/></button></div>}
    <section className="portal-overview-grid">
      <div className="portal-equity-card"><div className="portal-equity-top"><span>PAPER ACCOUNT EQUITY</span><span className="portal-virtual-tag">VIRTUAL · USD</span></div><div className="portal-equity-value">{usd(state?.account.equity)}</div><div className="portal-equity-change"><span className={(state?.account.total_pnl||0)>=0?"profit":"loss"}>{(state?.account.total_pnl||0)>=0?"+":""}{usd(state?.account.total_pnl||0)}</span><small>total paper P/L since reset</small></div><div className="portal-equity-bottom"><div><small>Balance</small><b>{usd(state?.account.balance)}</b></div><div><small>Floating P/L</small><b className={(state?.account.floating_pnl||0)>=0?"profit":"loss"}>{usd(state?.account.floating_pnl)}</b></div><div><small>Free margin</small><b>{usd(state?.account.free_margin)}</b></div></div><div className="portal-equity-glow"/></div>
      <div className="portal-quick-stats">
        <div className="portal-stat-card"><span><Wallet size={15}/> USED MARGIN</span><b>{usd(state?.account.margin)}</b><small>Margin currently in use</small></div>
        <div className="portal-stat-card"><span><Gauge size={15}/> MARGIN LEVEL</span><b>{state?.account.margin_level?number(state.account.margin_level,1)+"%":"—"}</b><small>Equity ÷ used margin</small></div>
        <div className="portal-stat-card"><span><Activity size={15}/> OPEN POSITIONS</span><b>{open.length}</b><small>{pending.length} pending orders</small></div>
        <div className="portal-stat-card"><span><LineChart size={15}/> CLOSED TRADES</span><b>{closed.length}</b><small>Recent trade history</small></div>
      </div>
    </section>
    <section className="portal-two-column">
      <div className="portal-card portal-positions-card"><div className="portal-card-header"><div><span className="portal-eyebrow">LIVE EXPOSURE</span><h2>Open positions</h2></div><Link href="/terminal/" className="portal-subtle-link">Manage all <ArrowRight size={13}/></Link></div>
        {open.length?<div className="portal-position-list">{open.slice(0,7).map(o=><div className="portal-position-row" key={o.id}><span className={cn("position-side-indicator",o.side.toLowerCase())}>{o.side==="BUY"?"B":"S"}</span><div className="portal-position-symbol"><b>{o.symbol}</b><small>{number(o.lots,2)} lots · {o.order_type}</small></div><div className="portal-position-price"><small>MARK</small><b>{number(o.current_price,4)}</b></div><div className="portal-position-pnl"><small>FLOATING P/L</small><b className={(o.floating_pnl||0)>=0?"profit":"loss"}>{usd(o.floating_pnl)}</b></div><button className="portal-close-position" onClick={()=>close(o.id)} title="Close paper position"><X size={13}/></button></div>)}</div>:<div className="portal-empty-state compact"><Activity size={22}/><b>No open positions</b><span>Your active paper positions will appear here.</span><Link href="/terminal/" className="portal-inline-action">Open terminal <ArrowRight size={13}/></Link></div>}
      </div>
      <div className="portal-card portal-markets-card"><div className="portal-card-header"><div><span className="portal-eyebrow">WATCHLIST SNAPSHOT</span><h2>Markets to watch</h2></div><Link href="/markets/" className="portal-subtle-link">Explore all <ArrowRight size={13}/></Link></div>
        <div className="portal-mini-market-list">{["EURUSD","XAUUSD","BTCUSD","NAS100","NIFTY50"].map(s=>{const q=quotes.get(s),ins=state?.instruments.find(i=>i.symbol===s);return <Link href={"/terminal/?symbol="+s} key={s}><div><b>{s}</b><small>{ins?.name}</small></div><strong>{q?number(q.mid,ins?.precision??2):"—"}</strong><span className={cn("feed-status",q?.is_stale?"stale":q?"live":"missing")}>{q?.is_stale?"STALE":q?"FEED OK":"NO FEED"}</span><ArrowUpRight size={12}/></Link>;})}</div>
      </div>
    </section>
    <section className="portal-card portal-quick-actions"><div className="portal-card-header"><div><span className="portal-eyebrow">TAKE CONTROL</span><h2>Quick actions</h2></div></div><div className="portal-action-grid"><button onClick={()=>setShowTicket(true)}><span><Plus size={18}/></span><b>Quick paper trade</b><small>Open a compact market ticket</small></button><Link href="/tools/"><span><SlidersHorizontal size={18}/></span><b>Risk tools</b><small>Plan size and review risk</small></Link><Link href="/dashboard/performance/"><span><LineChart size={18}/></span><b>Trade journal</b><small>Review closed positions</small></Link><button onClick={switchPause} className={state?.account.trading_paused?"pause-active":""}><span><ShieldAlert size={18}/></span><b>{state?.account.trading_paused?"Resume trading":"Kill Switch"}</b><small>{state?.account.trading_paused?"New paper orders are paused":"Pause new paper orders"}</small></button></div></section>
    <section className="portal-lower-grid"><div className="portal-card"><div className="portal-card-header"><div><span className="portal-eyebrow">PERFORMANCE PREVIEW</span><h2>Trade progress</h2></div><Link href="/dashboard/performance/" className="portal-subtle-link">Full analytics <ArrowRight size={13}/></Link></div><div className="portal-performance-preview"><div><b>{totalClosed?number(winRate,1)+"%":"—"}</b><small>Win rate</small></div><div><b>{usd(netClosed)}</b><small>Closed-trade P/L</small></div><div><b>{totalClosed}</b><small>Closed trades</small></div></div><EquityChart orders={closed}/></div>
      <div className="portal-card portal-safety-card"><div className="portal-safety-icon"><Shield size={20}/></div><span className="portal-eyebrow">TRADING DISCIPLINE</span><h2>{state?.account.trading_paused?"You're in control.":"Keep your process in focus."}</h2><p>{state?.account.trading_paused?"The Kill Switch is active. New paper orders are blocked until you resume trading.":"Use the Kill Switch when you need a pause. It blocks new paper orders while your open positions remain available to manage."}</p><button onClick={switchPause} className={cn("portal-button",state?.account.trading_paused?"primary":"ghost")}>{state?.account.trading_paused?<Play size={14}/>:<Pause size={14}/>} {state?.account.trading_paused?"Resume trading":"Pause new orders"}</button><button onClick={reset} className="portal-reset-link">Reset virtual account to $10,000</button></div>
    </section>
    {showTicket&&<div className="portal-modal-backdrop" onClick={()=>setShowTicket(false)}><div className="portal-quick-ticket" onClick={e=>e.stopPropagation()}><div className="portal-modal-head"><div><span className="portal-eyebrow">PAPER ORDER</span><h2>Quick trade</h2></div><button onClick={()=>setShowTicket(false)}><X size={17}/></button></div><label className="portal-input-label">INSTRUMENT<select value={symbol} onChange={e=>setSymbol(e.target.value)}>{(state?.instruments||[]).filter(i=>i.category==="Forex"||i.symbol==="XAUUSD"||i.category==="Indices"||i.category==="Crypto").map(i=><option key={i.symbol} value={i.symbol}>{i.symbol} · {i.name}</option>)}</select></label><div className="portal-side-picker"><button className={side==="SELL"?"sell-selected":""} onClick={()=>setSide("SELL")}>Sell {quotes.get(symbol)?number(quotes.get(symbol)?.bid,state?.instruments.find(i=>i.symbol===symbol)?.precision??2):""}</button><button className={side==="BUY"?"buy-selected":""} onClick={()=>setSide("BUY")}>Buy {quotes.get(symbol)?number(quotes.get(symbol)?.ask,state?.instruments.find(i=>i.symbol===symbol)?.precision??2):""}</button></div><label className="portal-input-label">VOLUME (LOTS)<input type="number" min=".01" max="100" step=".01" value={lots} onChange={e=>setLots(e.target.value)}/></label><div className="portal-modal-fields"><label className="portal-input-label">STOP LOSS · OPTIONAL<input type="number" step="any" value={sl} onChange={e=>setSl(e.target.value)} placeholder="Price"/></label><label className="portal-input-label">TAKE PROFIT · OPTIONAL<input type="number" step="any" value={tp} onChange={e=>setTp(e.target.value)} placeholder="Price"/></label></div><div className="portal-paper-warning">Paper trading only. This action opens a simulated position; no broker order is sent.</div><button disabled={busy||state?.account.trading_paused||!quotes.get(symbol)?.execution_available} className="portal-button primary full" onClick={()=>void place()}>{busy?"Submitting…":"Place "+side+" paper order"}</button><Link href={"/terminal/?symbol="+symbol} className="portal-modal-terminal-link">Open full order ticket <ArrowUpRight size={12}/></Link></div></div>}
  </div>;
}

function Kpi({label,value,note,icon,positive}:{label:string;value:string;note:string;icon:React.ReactNode;positive?:boolean}){
  return <div className="portal-kpi"><div className="portal-kpi-top"><span>{label}</span><i>{icon}</i></div><b className={positive===undefined?"":positive?"profit":"loss"}>{value}</b><small>{note}</small></div>;
}

export function SmartToolsSuite(){
  const [tab,setTab]=useState<"calculators"|"converter"|"analysis"|"news">("calculators");
  return <div className="smart-tools-suite">
    <div className="smart-tools-heading"><div><span className="portal-eyebrow">AHUM PATEL OIL EDGE</span><h2>Tools that make <em>thinking clearer.</em></h2><p>Calculate exposure, compare currencies and inspect independent chart analysis. No tool submits a trade on your behalf.</p></div></div>
    <div className="smart-tool-tabs">
      <button className={tab==="calculators"?"active":""} onClick={()=>setTab("calculators")}><SlidersHorizontal size={14}/> Calculators</button>
      <button className={tab==="converter"?"active":""} onClick={()=>setTab("converter")}><RefreshCw size={14}/> Currency converter</button>
      <button className={tab==="analysis"?"active":""} onClick={()=>setTab("analysis")}><Activity size={14}/> Technical snapshot</button>
      <button className={tab==="news"?"active":""} onClick={()=>setTab("news")}><Bell size={14}/> Market news</button>
    </div>
    {tab==="calculators"&&<TradingCalculators/>}
    {tab==="converter"&&<CurrencyConverter/>}
    {tab==="analysis"&&<TechnicalSnapshot/>}
    {tab==="news"&&<MarketNewsWidget/>}
    <div className="smart-tools-disclaimer"><Shield size={13}/> Independent trading tools. Market information can be delayed and does not constitute investment advice.</div>
  </div>;
}

function CurrencyConverter(){
  const symbols=["EURUSD","GBPUSD","USDJPY","USDCHF","USDCAD","AUDUSD","NZDUSD","USDINR","USDHKD","USDSEK","USDNOK","USDMXN"];
  const {quotes,state,refreshing,refresh,error}=useTradingState(symbols);
  const [from,setFrom]=useState("USD"),[to,setTo]=useState("INR"),[amount,setAmount]=useState("100");
  const currencies=["USD","EUR","GBP","JPY","CHF","CAD","AUD","NZD","INR","HKD","SEK","NOK","MXN"];
  const convertToUsd=(currency:string):number|null=>{
    if(currency==="USD")return 1;
    const direct=quotes.get(currency+"USD");
    if(direct&&!direct.is_stale)return direct.mid;
    const inverse=quotes.get("USD"+currency);
    if(inverse&&!inverse.is_stale&&inverse.mid>0)return 1/inverse.mid;
    return null;
  };
  const rate=useMemo(()=>{
    if(from===to)return 1;
    const a=convertToUsd(from),b=convertToUsd(to);
    return a!=null&&b!=null&&b>0?a/b:null;
  },[from,to,quotes]);
  const result=rate==null?null:(Number(amount)||0)*rate;
  return <div className="converter-panel">
    <div className="converter-intro"><div><span className="portal-eyebrow">FX CONVERSION</span><h3>Convert at an indicative rate.</h3><p>Uses the terminal's latest available indicative FX quotes. For crosses, conversion is calculated through USD.</p></div><button onClick={()=>void refresh()}><RefreshCw size={13}/>{refreshing?"Updating":"Refresh rates"}</button></div>
    <div className="converter-card"><div className="converter-inputs"><label>YOU SEND<input type="number" min="0" value={amount} onChange={e=>setAmount(e.target.value)}/><select value={from} onChange={e=>setFrom(e.target.value)}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label><button className="converter-swap" onClick={()=>{setFrom(to);setTo(from);}} aria-label="Swap currencies"><RefreshCw size={17}/></button><label>YOU RECEIVE<div className="converter-result">{result==null?"—":number(result,2)}</div><select value={to} onChange={e=>setTo(e.target.value)}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label></div><div className="converter-rate-line"><span>INDICATIVE RATE</span><b>{rate==null?"Unavailable":"1 "+from+" = "+number(rate,6)+" "+to}</b></div><p>Rate is indicative, not a bank, broker or executable conversion rate. {error||""}</p></div>
    <div className="converter-note-grid"><div><b>{state?.instruments.length||"—"}</b><span>market instruments</span></div><div><b>{quotes.size}</b><span>FX reference quotes cached</span></div><div><b>USD</b><span>base conversion route</span></div></div>
  </div>;
}

function TradingViewEmbed({kind,symbol="OANDA:EURUSD"}:{kind:"technical"|"news";symbol?:string}){
  const host=useRef<HTMLDivElement|null>(null);
  useEffect(()=>{
    const node=host.current;if(!node)return;
    node.replaceChildren();
    const container=document.createElement("div");
    container.className="tradingview-widget-container";
    const inner=document.createElement("div");
    inner.className="tradingview-widget-container__widget";
    inner.style.width="100%";
    inner.style.minHeight=kind==="technical"?"470px":"570px";
    const script=document.createElement("script");
    script.async=true;script.type="text/javascript";
    script.src=kind==="technical"?"https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js":"https://s3.tradingview.com/external-embedding/embed-widget-timeline.js";
    script.text=JSON.stringify(kind==="technical"?{
      interval:"1h",width:"100%",isTransparent:true,height:"470",
      symbol,showIntervalTabs:true,displayMode:"single",
      locale:"en",colorTheme:"dark"
    }:{
      feedMode:"all_symbols",isTransparent:true,displayMode:"regular",
      width:"100%",height:"570",colorTheme:"dark",locale:"en"
    });
    container.append(inner,script);node.appendChild(container);
    return()=>node.replaceChildren();
  },[kind,symbol]);
  return <div className="tradingview-panel"><div ref={host} className="tradingview-panel-host"><div className="tradingview-panel-placeholder">Loading TradingView {kind==="technical"?"technical overview":"market news"}…</div></div><div className="tradingview-attribution">Powered by <a href={kind==="technical"?"https://www.tradingview.com/technical-analysis/":"https://www.tradingview.com/news/"} target="_blank" rel="noreferrer">TradingView</a></div></div>;
}

function TechnicalSnapshot(){
  const [symbol,setSymbol]=useState("OANDA:EURUSD");
  return <div className="analysis-widget-panel"><div className="analysis-widget-heading"><div><span className="portal-eyebrow">THIRD-PARTY CHART ANALYSIS</span><h3>Technical snapshot</h3><p>TradingView's selected technical overview for the chosen instrument and timeframe.</p></div><select value={symbol} onChange={e=>setSymbol(e.target.value)}><option value="OANDA:EURUSD">EURUSD</option><option value="OANDA:GBPUSD">GBPUSD</option><option value="OANDA:USDJPY">USDJPY</option><option value="OANDA:XAUUSD">XAUUSD</option><option value="OANDA:XAGUSD">XAGUSD</option><option value="CAPITALCOM:US100">NAS100</option><option value="CAPITALCOM:US30">US30</option><option value="BINANCE:BTCUSDT">BTCUSD</option></select></div><TradingViewEmbed kind="technical" symbol={symbol}/></div>;
}
function MarketNewsWidget(){
  return <div className="analysis-widget-panel"><div className="analysis-widget-heading"><div><span className="portal-eyebrow">MARKET INTELLIGENCE</span><h3>Global market news</h3><p>Independent headlines from TradingView. Review the original publisher and timestamp before relying on any report.</p></div></div><TradingViewEmbed kind="news"/></div>;
}

const lessons=[
  {id:"market-basics",title:"Market fundamentals",level:"Beginner",duration:"8 min",summary:"Understand symbols, bid/ask, spread, sessions and the difference between base and quote currencies.",sections:[["Reading a Forex pair","EURUSD describes how many US dollars one euro is worth. The first currency is the base; the second is the quote currency."],["Bid, ask and spread","The bid is the price at which a market participant can sell; the ask is the price at which they can buy. The difference is the spread."],["Why sessions matter","Liquidity and volatility change through the day as regional markets open, overlap and close. A market can also be closed while a quote remains visible."]],question:"In EURUSD, which currency is the base currency?",answers:["US Dollar","Euro","Both equally"],correct:1},
  {id:"candlesticks",title:"Candlesticks & timeframes",level:"Beginner",duration:"10 min",summary:"Read open, high, low, close, candle bodies, wicks and the context of multiple timeframes.",sections:[["The candle body","A candle body connects the open and close for the selected interval. Its colour convention depends on the chart theme."],["The wick","The wick marks the highest and lowest traded prices in the interval. Long wicks can show rejection, but are not a signal by themselves."],["Timeframe context","A 5-minute candle and a daily candle tell different stories. Higher timeframes provide context; lower timeframes show more granular movement."]],question:"What do a candle's wicks represent?",answers:["Only the open and close","The high and low of the interval","The spread"],correct:1},
  {id:"orders",title:"Market & pending orders",level:"Beginner",duration:"9 min",summary:"Learn how market, limit and stop orders differ and why execution price can vary.",sections:[["Market orders","A market order requests immediate execution at the best available price. A displayed quote is not a guarantee of the eventual fill."],["Limit orders","A buy limit is set below the current market; a sell limit is set above. It seeks a more favourable price, but may not fill."],["Stop orders","A buy stop is normally placed above the market and a sell stop below it. When triggered, the order becomes a market-style execution request."]],question:"A buy limit is generally placed…",answers:["Above the current ask","Below the current ask","At any price without a trigger"],correct:1},
  {id:"risk",title:"Position sizing & risk",level:"Intermediate",duration:"12 min",summary:"Turn a chosen risk percentage and stop distance into a theoretical position size.",sections:[["Risk amount","Risk amount = account equity × risk percentage. For a $10,000 paper account at 1%, the planned risk is $100."],["Position size","Theoretical lots = risk amount ÷ (stop distance × pip value per lot). The pip value depends on the instrument and account currency."],["Execution caveats","Spread, slippage, fees, gaps, leverage and contract specifications can change the realised result. Stops do not guarantee a fixed loss."]],question:"A $10,000 account risks 1%. What is the planned risk amount?",answers:["$10","$100","$1,000"],correct:1},
  {id:"journal",title:"Review & trade journaling",level:"Intermediate",duration:"7 min",summary:"Use a trading journal to review outcomes, rule adherence and recurring mistakes.",sections:[["Record the plan","Write down the setup, entry rationale, invalidation level and intended risk before placing a trade."],["Review outcomes","Track realised P/L alongside execution quality. One profitable outcome does not automatically mean the process was good."],["Look for patterns","Review samples rather than isolated trades. Look for repeated rule breaks, oversized exposure and changing performance by session or setup."]],question:"What should a journal review focus on?",answers:["Only the largest winning trade","Process quality and repeated patterns","Changing strategy after every loss"],correct:1}
];

export function LearningHub(){
  const [active,setActive]=useState(lessons[0].id);
  const [completed,setCompleted]=useState<string[]>([]);
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const [revealed,setRevealed]=useState<Record<string,boolean>>({});
  useEffect(()=>{try{const stored=JSON.parse(localStorage.getItem("zuperior-academy-progress")||"[]");if(Array.isArray(stored))setCompleted(stored);}catch{}},[]);
  const lesson=lessons.find(x=>x.id===active)||lessons[0];
  const markComplete=()=>{
    const next=[...new Set([...completed,active])];setCompleted(next);
    try{localStorage.setItem("zuperior-academy-progress",JSON.stringify(next));}catch{}
  };
  const choose=(i:number)=>{setAnswers(a=>({...a,[active]:i}));setRevealed(r=>({...r,[active]:true}));};
  return <div className="learning-hub"><div className="learning-progress"><div><span className="portal-eyebrow">YOUR LEARNING PATH</span><h2>Build skill, <em>one concept at a time.</em></h2><p>Independent educational content for practising in the virtual terminal. Not a signal service or trading advice.</p></div><div className="learning-progress-meter"><b>{completed.length}/{lessons.length}</b><span>lessons completed</span><i><em style={{width:(completed.length/lessons.length*100)+"%"}}/></i></div></div>
    <div className="learning-layout"><aside className="learning-sidebar"><span className="portal-eyebrow">COURSE CONTENT</span>{lessons.map((l,i)=><button key={l.id} onClick={()=>setActive(l.id)} className={cn(active===l.id&&"active")}><span className="lesson-number">{completed.includes(l.id)?<Check size={13}/>:String(i+1).padStart(2,"0")}</span><span><b>{l.title}</b><small>{l.level} · {l.duration}</small></span><ChevronRight size={13}/></button>)}</aside>
      <article className="learning-lesson"><div className="learning-lesson-meta"><span>{lesson.level}</span><span><Clock size={12}/> {lesson.duration}</span><span>{completed.includes(active)?"COMPLETED":"LESSON"}</span></div><h3>{lesson.title}</h3><p className="learning-summary">{lesson.summary}</p><div className="lesson-sections">{lesson.sections.map(([title,body],i)=><section key={title}><span>0{i+1}</span><div><h4>{title}</h4><p>{body}</p></div></section>)}</div><div className="lesson-quiz"><span className="portal-eyebrow">KNOWLEDGE CHECK</span><h4>{lesson.question}</h4><div>{lesson.answers.map((a,i)=><button key={a} className={revealed[active]&&i===lesson.correct?"correct":revealed[active]&&answers[active]===i?"incorrect":""} onClick={()=>choose(i)} disabled={!!revealed[active]}>{String.fromCharCode(65+i)}. {a}{revealed[active]&&i===lesson.correct&&<Check size={14}/>}</button>)}</div>{revealed[active]&&<p className={answers[active]===lesson.correct?"quiz-correct":"quiz-incorrect"}>{answers[active]===lesson.correct?"Correct. Well done.":"Not quite. The correct answer is highlighted above."}</p>}</div><div className="lesson-footer"><span>Learning content · Review at your own pace</span><button disabled={completed.includes(active)} onClick={markComplete}>{completed.includes(active)?"Completed":"Mark lesson complete"} <Check size={14}/></button></div></article>
    </div>
  </div>;
}
