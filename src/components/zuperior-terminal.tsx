"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity, BarChart3, Bell, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Clock, Crosshair, Grid2X2, Heart, Info, LayoutGrid, Maximize2,
  Menu, Minus, MoreHorizontal, PanelLeft, Plus, RefreshCw, Search, Settings,
  Shield, SlidersHorizontal, Star, TrendingDown, TrendingUp, Wallet, X, Zap,
  ChartCandlestick, ArrowDownRight, ArrowUpRight, Volume2, Sun, Moon, Droplet
} from "lucide-react";

type Instrument={symbol:string;name:string;category:string;precision:number;leverage:number;contractSize:number;quoteCurrency:string;conversionSymbol?:string;conversionInverted?:boolean};
type Quote={symbol:string;mid:number;bid:number|null;ask:number|null;spread:number|null;source:string;provider:string;data_quality:"live"|"delayed"|"closed"|"stale";currency:string;market_state:string;execution_available:boolean;price_as_of:string;received_at:string;is_stale:boolean;change_percent:number|null;day_high:number|null;day_low:number|null;volume:number|null};
type Order={id:string;symbol:string;side:"BUY"|"SELL";order_type:"MARKET"|"LIMIT"|"STOP";status:"open"|"pending"|"closed"|"cancelled";lots:number;entry_price:number|null;trigger_price:number|null;exit_price:number|null;stop_loss:number|null;take_profit:number|null;realized_profit:number|null;floating_pnl:number|null;current_price:number|null;margin_used:number;created_at:string;opened_at:string|null;closed_at:string|null};
type Alert={id:string;symbol:string;condition:"ABOVE"|"BELOW";target_price:number;status:"active"|"triggered"|"cancelled";created_at:string;triggered_at:string|null};
type Account={display_name:string;currency:string;balance:number;credit:number;equity:number;free_margin:number;margin:number;margin_level:number;total_pnl:number;floating_pnl:number;trading_paused:boolean;leverage:number};
type Preferences={watchlist_symbols:string[];active_symbol:string;timeframe:string;chart_layout:number;chart_slots:string[];order_mode:string};
type TerminalState={account:Account;instruments:Instrument[];quotes:Quote[];orders:Order[];closed:Order[];alerts:Alert[];triggered_alert_ids:string[];preferences:Preferences;market_data:{provider:string;configured:boolean;twelve_data_configured?:boolean;crypto_fallback_available?:boolean;mode:string;streaming:boolean;quotes_with_execution:number;quotes_loaded:number};server_time:string};
type PanelTab="open"|"pending"|"closed"|"alerts";
type Category="Favorites"|"Forex"|"Stocks"|"Commodities"|"Indices"|"Crypto";

const SUPABASE_URL=(process.env.NEXT_PUBLIC_SUPABASE_URL||"").replace(/\/$/,"");
const API_KEY=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"";
const API_URL=SUPABASE_URL+"/functions/v1/zuperior-terminal";
const TIMEFRAMES=["1m","5m","15m","30m","1h","4h","1d","1w","1M"];
const CATEGORIES:Category[]=["Favorites","Forex","Stocks","Commodities","Indices","Crypto"];
const DEFAULT_SLOTS=["EURUSD","GBPUSD","XAUUSD","BTCUSD"];
const TV_SYMBOLS:Record<string,string>={
  EURUSD:"OANDA:EURUSD",GBPUSD:"OANDA:GBPUSD",USDJPY:"OANDA:USDJPY",USDCHF:"OANDA:USDCHF",USDCAD:"OANDA:USDCAD",
  AUDUSD:"OANDA:AUDUSD",NZDUSD:"OANDA:NZDUSD",EURGBP:"OANDA:EURGBP",EURJPY:"OANDA:EURJPY",GBPJPY:"OANDA:GBPJPY",
  XAUUSD:"OANDA:XAUUSD",XAGUSD:"OANDA:XAGUSD",US30:"CAPITALCOM:US30",US500:"CAPITALCOM:US500",NAS100:"CAPITALCOM:US100",
  GER40:"CAPITALCOM:DE40",UK100:"CAPITALCOM:UK100",JP225:"CAPITALCOM:JPN225",NIFTY50:"NSE:NIFTY",BANKNIFTY:"NSE:BANKNIFTY",
  SENSEX:"BSE:SENSEX",BTCUSD:"BINANCE:BTCUSDT",ETHUSD:"BINANCE:ETHUSDT",SOLUSD:"BINANCE:SOLUSDT",XRPUSD:"BINANCE:XRPUSDT"
};
const tvSymbol=(symbol:string,category?:string)=>{
  if(TV_SYMBOLS[symbol])return TV_SYMBOLS[symbol];
  if(category==="Stocks")return "NASDAQ:"+symbol;
  if(category==="Crypto")return "BINANCE:"+symbol.replace("USD","USDT");
  if(category==="Forex")return "OANDA:"+symbol;
  return symbol;
};
const cls=(...v:(string|false|null|undefined)[])=>v.filter(Boolean).join(" ");
const money=(v:number|undefined|null,currency="USD")=>v==null||!Number.isFinite(v)?"—":new Intl.NumberFormat("en-US",{style:"currency",currency,minimumFractionDigits:2,maximumFractionDigits:2}).format(v);
const moneyPnl=(v:number|undefined|null,currency="USD")=>{if(v==null||!Number.isFinite(v))return "—";const a=Math.abs(v),minimumFractionDigits=a<0.01?6:2,maximumFractionDigits=a<0.01?6:a<1?4:2;return new Intl.NumberFormat("en-US",{style:"currency",currency,minimumFractionDigits,maximumFractionDigits}).format(v);};
const fmt=(v:number|undefined|null,d=2)=>v==null||!Number.isFinite(v)?"—":Number(v).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const stamp=(s:string|null|undefined)=>s?new Date(s).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"}):"—";

async function api<T=any>(token:string,action:string,payload:Record<string,unknown>={}):Promise<T>{
  if(!SUPABASE_URL.startsWith("https://")||!API_KEY)throw new Error("Trading workspace backend is not configured. Check the Supabase connection settings.");
  const response=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json","apikey":API_KEY,"x-zuperior-session":token},body:JSON.stringify({action,...payload}),cache:"no-store"});
  const data=await response.json().catch(()=>({error:"The server returned an invalid response."}));
  if(!response.ok)throw new Error(data.error||"Request failed ("+response.status+")");
  return data as T;
}

function TradingChart({symbol,timeframe,theme="dark",selected,onSelect}:{symbol:string;timeframe:string;theme?:"dark"|"light";selected?:boolean;onSelect?:()=>void}){
  const interval:Record<string,string>={"1m":"1","5m":"5","15m":"15","30m":"30","1h":"60","4h":"240","1d":"D","1w":"W","1M":"M"};
  const instrumentTV=TV_SYMBOLS[symbol]||tvSymbol(symbol);
  const src="https://www.tradingview.com/widgetembed/?symbol="+encodeURIComponent(instrumentTV)
    +"&interval="+(interval[timeframe]||"1")+"&hidesidetoolbar=0&symboledit=0&saveimage=0&toolbarbg=0b1019&studies=[]&theme="+theme
    +"&style=1&timezone=Asia%2FKolkata&withdateranges=1&hideideas=1&locale=en&allow_symbol_change=1";
  return <div className={cls("tv-chart-shell",selected&&"chart-selected")} onClick={onSelect}>
    <iframe title={symbol+" TradingView chart"} src={src} loading="lazy" allowFullScreen/>
  </div>;
}

export default function ZuperiorTerminal(){
  const [token,setToken]=useState("");
  const [state,setState]=useState<TerminalState|null>(null);
  const [loading,setLoading]=useState(true);
  const [refreshing,setRefreshing]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [selectedSymbol,setSelectedSymbol]=useState("EURUSD");
  const [category,setCategory]=useState<Category>("Favorites");
  const [query,setQuery]=useState("");
  const [timeframe,setTimeframe]=useState("1m");
  const [layout,setLayout]=useState(1);
  const [chartSlots,setChartSlots]=useState<string[]>(DEFAULT_SLOTS);
  const [activeChart,setActiveChart]=useState(0);
  const [orderMode,setOrderMode]=useState<"regular"|"one-click"|"risk-calculator">("regular");
  const [orderType,setOrderType]=useState<"MARKET"|"LIMIT"|"STOP">("MARKET");
  const [lots,setLots]=useState("0.01");
  const [pendingPrice,setPendingPrice]=useState("");
  const [stopLoss,setStopLoss]=useState("");
  const [takeProfit,setTakeProfit]=useState("");
  const [riskPercent,setRiskPercent]=useState("1");
  const [riskDistance,setRiskDistance]=useState("0.001");
  const [panelTab,setPanelTab]=useState<PanelTab>("open");
  const [alertSymbol,setAlertSymbol]=useState("EURUSD");
  const [alertPrice,setAlertPrice]=useState("");
  const [alertCondition,setAlertCondition]=useState<"ABOVE"|"BELOW">("ABOVE");
  const [showWatchlist,setShowWatchlist]=useState(false);
  const [showTicket,setShowTicket]=useState(false);
  const [showBottom,setShowBottom]=useState(true);
  const [expandedWatchlist,setExpandedWatchlist]=useState(true);
  const [theme,setTheme]=useState<"dark"|"light">("dark");
  const searchRef=useRef<HTMLInputElement|null>(null);
  const buyActionRef=useRef<HTMLButtonElement|null>(null);
  const sellActionRef=useRef<HTMLButtonElement|null>(null);
  const [lastUpdated,setLastUpdated]=useState("");
  const timer=useRef<number|null>(null);
  const refreshRef=useRef<((currentToken:string,symbols?:string[])=>Promise<void>)|null>(null);
  const initiated=useRef(false);

  const selectedInstrument=useMemo(()=>state?.instruments.find(i=>i.symbol===selectedSymbol)||null,[state?.instruments,selectedSymbol]);
  const quoteMap=useMemo(()=>new Map((state?.quotes||[]).map(q=>[q.symbol,q])),[state?.quotes]);
  const selectedQuote=quoteMap.get(selectedSymbol)||null;
  const snapshotAgeSeconds=selectedQuote?.received_at?Math.max(0,Math.floor((Date.now()-new Date(selectedQuote.received_at).getTime())/1000)):null;
  const selectedUsdConversion=useMemo(()=>{
    if(!selectedInstrument?.conversionSymbol)return 1;
    const q=quoteMap.get(selectedInstrument.conversionSymbol);
    if(!q||q.is_stale||q.mid<=0)return null;
    return selectedInstrument.conversionInverted?1/q.mid:q.mid;
  },[selectedInstrument,quoteMap]);
  const favorites=state?.preferences?.watchlist_symbols||[];
  const filteredInstruments=useMemo(()=>{
    const q=query.trim().toLowerCase();
    return (state?.instruments||[]).filter(i=>{
      const inCategory=q?true:(category==="Favorites"?favorites.includes(i.symbol):i.category===category);
      return inCategory&&(!q||i.symbol.toLowerCase().includes(q)||i.name.toLowerCase().includes(q));
    });
  },[state?.instruments,category,favorites,query]);
  const openOrders=(state?.orders||[]).filter(o=>o.status==="open");
  const pendingOrders=(state?.orders||[]).filter(o=>o.status==="pending");
  const totalPnl=state?.account.total_pnl||0;
  const floatingPnl=state?.account.floating_pnl||0;
  const canTrade=Boolean(state?.account&&!state.account.trading_paused&&selectedQuote&&!selectedQuote.is_stale&&selectedQuote.execution_available&&selectedQuote.market_state==="OPEN");
  const suggestedLots=useMemo(()=>{
    const equity=state?.account.equity||0;
    const risk=Math.max(0,Number(riskPercent)||0)/100*equity;
    const distance=Math.max(0,Number(riskDistance)||0);
    const contract=selectedInstrument?.contractSize??(selectedInstrument?.category==="Forex"?100000:selectedSymbol==="XAUUSD"?100:selectedSymbol==="XAGUSD"?5000:1);
    if(!distance||!contract||selectedUsdConversion==null)return 0;
    return Math.min(100,Math.max(0,Number((risk/(distance*contract*selectedUsdConversion)).toFixed(2))));
  },[state?.account.equity,riskPercent,riskDistance,selectedInstrument,selectedSymbol,selectedUsdConversion]);

  const refresh=useCallback(async(currentToken=token, symbols?:string[])=>{
    if(!currentToken)return;
    setRefreshing(true);
    try{
      const needed=symbols||[selectedSymbol,...favorites.slice(0,8),...chartSlots.slice(0,layout)];
      const data=await api<TerminalState>(currentToken,"state",{symbols:[...new Set(needed)]});
      setState(data);
      setLastUpdated(new Date().toLocaleTimeString());
      setError("");
    }catch(e){
      setError(e instanceof Error?e.message:"Could not load the trading workspace");
    }finally{setRefreshing(false);setLoading(false);}
  },[token,selectedSymbol,favorites,chartSlots,layout]);

  useEffect(()=>{
    if(initiated.current)return;
    initiated.current=true;
    try{
      const requestedSymbol=new URLSearchParams(window.location.search).get("symbol")?.toUpperCase();
      if(requestedSymbol)setSelectedSymbol(requestedSymbol);
      // Keep the terminal and portal on one paper account. Prefer the legacy terminal token
      // so existing terminal orders and trade history remain attached to the same account.
      let session=window.localStorage.getItem("zuperior-demo-session")||window.localStorage.getItem("zuperior-session")||"";
      if(session.length<32)session=window.crypto.randomUUID().replace(/-/g,"")+window.crypto.randomUUID().replace(/-/g,"");
      window.localStorage.setItem("zuperior-demo-session",session);
      window.localStorage.setItem("zuperior-session",session);
      setToken(session);
    }catch{
      setError("This browser does not allow local storage. Enable site storage to create a trading session.");
      setLoading(false);
    }
  },[]);

  useEffect(()=>{refreshRef.current=refresh;},[refresh]);

  useEffect(()=>{
    try{
      const saved=window.localStorage.getItem("zuperior-theme");
      if(saved==="light"||saved==="dark")setTheme(saved);
    }catch{}
  },[]);
  useEffect(()=>{
    try{window.localStorage.setItem("zuperior-theme",theme);}catch{}
  },[theme]);
  useEffect(()=>{
    const onKeyDown=(event:KeyboardEvent)=>{
      const target=event.target as HTMLElement|null;
      const editing=Boolean(target&&(target.tagName==="INPUT"||target.tagName==="TEXTAREA"||target.tagName==="SELECT"||target.isContentEditable));
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){
        event.preventDefault();searchRef.current?.focus();searchRef.current?.select();return;
      }
      if(event.key==="Escape"){
        setShowWatchlist(false);setShowTicket(false);searchRef.current?.blur();return;
      }
      // B/S focus the corresponding trade action; the user must still
      // confirm by pressing the visible order button.
      if(!editing&&!event.metaKey&&!event.ctrlKey&&!event.altKey&&event.key.toLowerCase()==="b"){
        event.preventDefault();setShowTicket(true);window.setTimeout(()=>buyActionRef.current?.focus(),80);return;
      }
      if(!editing&&!event.metaKey&&!event.ctrlKey&&!event.altKey&&event.key.toLowerCase()==="s"){
        event.preventDefault();setShowTicket(true);window.setTimeout(()=>sellActionRef.current?.focus(),80);return;
      }
    };
    window.addEventListener("keydown",onKeyDown);
    return()=>window.removeEventListener("keydown",onKeyDown);
  },[]);
  useEffect(()=>{
    if(!token)return;
    void refreshRef.current?.(token);
    timer.current=window.setInterval(()=>void refreshRef.current?.(token),15000);
    return()=>{if(timer.current!==null)window.clearInterval(timer.current);};
  },[token]);

  useEffect(()=>{
    const category=state?.instruments.find(i=>i.symbol===selectedSymbol)?.category;
    if(selectedSymbol==="XAUUSD")setRiskDistance("10");
    else if(selectedSymbol==="XAGUSD")setRiskDistance("0.10");
    else if(selectedSymbol.endsWith("JPY"))setRiskDistance("0.10");
    else if(category==="Forex")setRiskDistance("0.001");
    else if(category==="Crypto")setRiskDistance("500");
    else setRiskDistance("50");
  // Keep the calculator distance in the selected instrument's quoted price units.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[selectedSymbol,Boolean(state?.instruments.length)]);

  useEffect(()=>{
    if(!state)return;
    const p=state.preferences;
    const requestedSymbol=typeof window!=="undefined"?new URLSearchParams(window.location.search).get("symbol")?.toUpperCase():null;
    if(requestedSymbol&&state.instruments.some(i=>i.symbol===requestedSymbol))setSelectedSymbol(requestedSymbol);
    else if(p.active_symbol&&state.instruments.some(i=>i.symbol===p.active_symbol))setSelectedSymbol(p.active_symbol);
    if(TIMEFRAMES.includes(p.timeframe))setTimeframe(p.timeframe);
    if([1,2,4,8].includes(p.chart_layout))setLayout(p.chart_layout);
    if(p.chart_slots?.length)setChartSlots(p.chart_slots);
    if(["regular","one-click","risk-calculator"].includes(p.order_mode))setOrderMode(p.order_mode as any);
  // Hydrate once from the first server snapshot.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[Boolean(state)]);

  const notify=(message:string)=>{setNotice(message);window.setTimeout(()=>setNotice(""),3800);};
  const send=async(action:string,payload:Record<string,unknown>={})=>{
    if(!token)return;
    setError("");
    try{
      const data=await api<any>(token,action,payload);
      if(data.state)setState(data.state);
      else if(data.account)setState(data as TerminalState);
      if(action==="state")setState(data as TerminalState);
      setLastUpdated(new Date().toLocaleTimeString());
      return data;
    }catch(e){
      setError(e instanceof Error?e.message:"Action failed");
      throw e;
    }
  };
  const persistPreferences=(patch:Record<string,unknown>)=>{
    if(!token)return;
    const payload={
      watchlist_symbols:patch.watchlist_symbols??favorites,
      active_symbol:patch.active_symbol??selectedSymbol,
      timeframe:patch.timeframe??timeframe,
      chart_layout:patch.chart_layout??layout,
      chart_slots:patch.chart_slots??chartSlots,
      order_mode:patch.order_mode??orderMode
    };
    void send("save_preferences",payload).catch(()=>{});
  };
  const chooseInstrument=(symbol:string)=>{
    setSelectedSymbol(symbol);setAlertSymbol(symbol);
    setChartSlots(old=>{const next=[...old];next[activeChart]=symbol;return next;});
    persistPreferences({active_symbol:symbol,chart_slots:chartSlots.map((s,i)=>i===activeChart?symbol:s)});
    setShowWatchlist(false);
  };
  const toggleFavorite=(symbol:string)=>{
    const next=favorites.includes(symbol)?favorites.filter(s=>s!==symbol):[...favorites,symbol];
    persistPreferences({watchlist_symbols:next});
    setState(old=>old?{...old,preferences:{...old.preferences,watchlist_symbols:next}}:old);
  };
  const chooseLayout=(value:number)=>{
    const seed=[selectedSymbol,...chartSlots.filter(s=>s!==selectedSymbol)];
    const next=seed.slice(0,value);
    while(next.length<value)next.push((state?.instruments||[]).find(i=>!next.includes(i.symbol))?.symbol||"EURUSD");
    setLayout(value);setChartSlots(next);persistPreferences({chart_layout:value,chart_slots:next});
  };
  const chooseTimeframe=(tf:string)=>{setTimeframe(tf);persistPreferences({timeframe:tf});};
  const chooseMode=(mode:"regular"|"one-click"|"risk-calculator")=>{
    if(mode==="one-click"&&!window.confirm("Enable One-Click Paper Trading? Each Buy/Sell click will submit a simulated order immediately without a confirmation step."))return;
    setOrderMode(mode);persistPreferences({order_mode:mode});
  };
  const placeOrder=async(side:"BUY"|"SELL")=>{
    if(!canTrade){setError(state?.account.trading_paused?"Kill Switch is active. Trading is paused.":!selectedQuote?selectedInstrument?.category==="Crypto"?"No live Coinbase Exchange quote is available for "+selectedSymbol+". Refresh the market feed.":"Add TWELVE_DATA_API_KEY in Supabase to load live FX, metals, indices and stock quotes.":!selectedQuote.execution_available?selectedQuote.provider+" has not supplied a fresh bid/ask for "+selectedSymbol+".":"The market is closed or its quote is stale.");return;}
    const actualLots=orderMode==="risk-calculator"&&suggestedLots>0?suggestedLots:Number(lots);
    try{
      const data=await send("order",{
        symbol:selectedSymbol,side,order_type:orderType,lots:actualLots,
        trigger_price:orderType==="MARKET"?null:(pendingPrice||null),
        stop_loss:stopLoss||null,take_profit:takeProfit||null,
      });
      if(data?.state)setState(data.state);
      notify(side+" "+selectedSymbol+" "+(orderType==="MARKET"?"position opened":"pending order placed")+" · "+actualLots.toFixed(2)+" lots");
      setPanelTab(orderType==="MARKET"?"open":"pending");setShowTicket(false);
    }catch{}
  };
  const closeOrder=(id:string)=>{void send("close_order",{order_id:id}).then(()=>notify("Position closed")).catch(()=>{});};
  const cancelOrder=(id:string)=>{void send("cancel_order",{order_id:id}).then(()=>notify("Pending order cancelled")).catch(()=>{});};
  const createAlert=async(e:React.FormEvent)=>{
    e.preventDefault();
    try{await send("create_alert",{symbol:alertSymbol,condition:alertCondition,target_price:Number(alertPrice)});setAlertPrice("");notify("Price alert created for "+alertSymbol);}
    catch{}
  };
  const cancelAlert=(id:string)=>{void send("cancel_alert",{alert_id:id}).then(()=>notify("Alert cancelled")).catch(()=>{});};
  const killSwitch=()=>{const next=!state?.account.trading_paused;void send("kill_switch",{paused:next}).then(()=>notify(next?"Kill Switch enabled · new orders paused":"Trading resumed")).catch(()=>{});};
  const closeAll=()=>{if(!openOrders.length)return;if(!window.confirm("Close all "+openOrders.length+" open paper positions at the latest available provider bid/ask prices?"))return;void send("close_all").then(()=>notify("Close-all request completed")).catch(()=>{});};

  const activeSlots=chartSlots.slice(0,layout);
  const visibleOrders=panelTab==="open"?openOrders:panelTab==="pending"?pendingOrders:panelTab==="closed"?(state?.closed||[]):[];
  const quoteText=(symbol:string,side:"bid"|"ask")=>fmt(quoteMap.get(symbol)?.[side],(state?.instruments.find(i=>i.symbol===symbol)?.precision??2));
  const chartHeader=(symbol:string,index:number)=><div className="chart-panel-head">
    <button className="chart-panel-symbol" onClick={()=>{setSelectedSymbol(symbol);setActiveChart(index);}}>{symbol}<ChevronDown size={13}/></button>
    <span className={cls("chart-live-dot",quoteMap.get(symbol)?.is_stale?"stale":"")}/>
    <span className={cls("chart-panel-change",(quoteMap.get(symbol)?.mid||0)>0?"positive":"")}>{quoteMap.get(symbol)?fmt(quoteMap.get(symbol)?.mid,state?.instruments.find(i=>i.symbol===symbol)?.precision??2):"—"}</span>
    <button className="chart-panel-expand" onClick={()=>{setSelectedSymbol(symbol);setActiveChart(index);chooseLayout(1);}} aria-label="Expand chart"><Maximize2 size={13}/></button>
  </div>;

  if(loading&&!state)return <main className="terminal-loading" role="status" aria-live="polite"><div className="loading-brand"><span className="loading-brand-mark"><Droplet size={22} fill="currentColor"/></span><b>AHUM PATEL OIL</b></div><div className="loading-terminal-caption">INSTITUTIONAL MARKET WORKSPACE</div><div className="loading-line"><i/></div><span>{error?"Connection needs attention":"Connecting to secure paper workspace…"}</span><div className="loading-skeleton-row"><i/><i/><i/></div>{error&&<p>{error}</p>}</main>;

  return <main className="zuperior-terminal" data-theme={theme}>
    <header className="zt-topbar">
      <Link href="/" className="zt-brand" aria-label="Back to Ahum Patel Oil home">
        <div className="zt-brand-mark"><Droplet size={19} fill="currentColor"/></div>
        <div className="zt-brand-text"><b>AHUM PATEL OIL</b><span>TRADING TERMINAL</span></div>
      </Link>
      <button className="mobile-watchlist-toggle" onClick={()=>setShowWatchlist(v=>!v)} aria-label="Open watchlist"><PanelLeft size={18}/></button>
      <div className="zt-top-search"><Search size={16}/><input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search markets, symbols…" aria-label="Search instruments and markets"/><kbd>⌘ / Ctrl K</kbd></div>
      <div className="zt-top-right">
        <div className={cls("connection-chip",state?.market_data?.configured||selectedQuote?.execution_available?"data-configured":"data-unconfigured")}><i/>{refreshing?"SYNCING":selectedQuote?.execution_available?selectedQuote.provider.toUpperCase():selectedInstrument?.category==="Crypto"?"CRYPTO FEED OFFLINE":state?.market_data?.configured?"TWELVE DATA":"DATA KEY REQUIRED"}</div><span className="broker-state-chip">PAPER · SIMULATED</span>
        <button className="theme-toggle icon-button" onClick={()=>setTheme(v=>v==="dark"?"light":"dark")} aria-label={"Switch to "+(theme==="dark"?"light":"dark")+" theme"} title={theme==="dark"?"Switch to light theme":"Switch to dark theme"}>{theme==="dark"?<Sun size={16}/>:<Moon size={16}/>}</button>
        <button className={cls("kill-switch",state?.account.trading_paused&&"active")} onClick={killSwitch}><Shield size={15}/>{state?.account.trading_paused?"Trading paused":"Kill Switch"}</button>
        <button className="mobile-menu-toggle" onClick={()=>setShowTicket(v=>!v)} aria-label="Open order ticket"><SlidersHorizontal size={18}/></button>
      </div>
    </header>

    <section className="terminal-pnl-strip" aria-label="Account profit and loss">
      <div className="terminal-pnl-metric"><small>TOTAL P&amp;L</small><b className={totalPnl>=0?"positive":"negative"}>{totalPnl>=0?"+":""}{moneyPnl(totalPnl)}</b></div>
      <div className="terminal-pnl-metric terminal-pnl-live"><small>LIVE / FLOATING P&amp;L</small><b key={lastUpdated} className={cls("pnl-live-value",floatingPnl>=0?"positive":"negative")}>{floatingPnl>=0?"+":""}{moneyPnl(floatingPnl)}</b></div>
      <div className="terminal-pnl-metric terminal-pnl-equity"><small>EQUITY</small><b>{money(state?.account.equity)}</b></div>
    </section>

    {(error||notice)&&<div className={cls("zt-toast",error?"error":"success")}>{error||notice}<button onClick={()=>{setError("");setNotice("");}}><X size={14}/></button></div>}

    <div className="zt-workspace">
      <aside className={cls("watchlist-panel",!expandedWatchlist&&"collapsed",showWatchlist&&"mobile-open")}>
        <div className="panel-title-row"><div><span className="overline">MARKET WATCH</span><h2>Instruments</h2></div><button className="icon-button" onClick={()=>setExpandedWatchlist(v=>!v)} aria-label="Collapse watchlist"><PanelLeft size={16}/></button></div>
        <div className="watchlist-tabs">{CATEGORIES.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?"active":""}>{c==="Favorites"?<Star size={12}/>:null}{c==="Favorites"?"Fav":c}</button>)}</div>
        <div className="watchlist-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find instrument"/></div>
        <div className="watchlist-columns"><span>SYMBOL</span><span>BID</span><span>ASK</span></div>
        <div className="watchlist-list">
          {filteredInstruments.map(i=>{
            const q=quoteMap.get(i.symbol);
            return <div key={i.symbol} className={cls("watchlist-row",selectedSymbol===i.symbol&&"selected")}>
              <button className="watchlist-select" onClick={()=>chooseInstrument(i.symbol)}>
                <span className={cls("asset-icon",i.category.toLowerCase())}>{i.symbol.slice(0,2)}</span>
                <span className="asset-name"><b>{i.symbol}</b><small>{i.name}</small>{q?.change_percent!=null&&<em className={q.change_percent>=0?"positive":"negative"}>{q.change_percent>=0?"+":""}{fmt(q.change_percent,2)}%</em>}</span>
              </button>
              <span className="watch-price">{q?fmt(q.bid,i.precision):"—"}</span>
              <span className="watch-price">{q?fmt(q.ask,i.precision):"—"}</span>
              <button className={cls("watch-fav",favorites.includes(i.symbol)&&"is-fav")} onClick={()=>toggleFavorite(i.symbol)} aria-label="Toggle favorite"><Star size={12} fill={favorites.includes(i.symbol)?"currentColor":"none"}/></button>
            </div>;
          })}
          {!filteredInstruments.length&&<div className="watch-empty">No instruments found</div>}
        </div>
        <div className="watchlist-foot"><span>{state?.instruments.length||0} instruments</span><span>Prices may be delayed</span></div>
        {showWatchlist&&<button className="mobile-drawer-close" onClick={()=>setShowWatchlist(false)}><X size={18}/> Close watchlist</button>}
      </aside>

      <section className="terminal-main">
        <div className="market-titlebar">
          <div className="selected-market">
            <div className="selected-market-icon">{selectedInstrument?.symbol.slice(0,2)||"FX"}</div>
            <div><b>{selectedInstrument?.symbol||selectedSymbol}</b><small>{selectedInstrument?.name||"Select a market"} · {selectedInstrument?.category||"Market"}</small></div>
            <span className={cls("market-status",selectedQuote?.is_stale?"delayed":"")}>{!selectedQuote?(selectedInstrument?.category==="Crypto"?"EXCHANGE QUOTE PENDING":"PROVIDER REQUIRED"):selectedQuote.is_stale?"STALE":selectedQuote.market_state==="CLOSED"?"MARKET CLOSED":selectedQuote.execution_available?"BID / ASK READY":"MARK PRICE ONLY"}</span>
          </div>
          <div className="market-title-actions">
            <div className="quick-price"><small>SELL</small><b className="sell-text">{selectedQuote?fmt(selectedQuote.bid,selectedInstrument?.precision??2):"—"}</b></div>
            <div className="quick-price"><small>BUY</small><b className="buy-text">{selectedQuote?fmt(selectedQuote.ask,selectedInstrument?.precision??2):"—"}</b></div>
            <button className="icon-button" onClick={()=>void refresh()} aria-label="Refresh market data"><RefreshCw size={15}/></button>
          </div>
        </div>
        <div className="chart-toolbar">
          <div className="chart-tool-left">
            <span className="toolbar-label">CHARTS</span>
            {[1,2,4,8].map(n=><button key={n} className={layout===n?"active":""} onClick={()=>chooseLayout(n)}>{n===1?<BarChart3 size={15}/>:n===2?<LayoutGrid size={15}/>:n===4?<Grid2X2 size={15}/>:<span className="eight-grid">8</span>}</button>)}
            <span className="toolbar-divider"/>
            <div className="timeframe-list">{TIMEFRAMES.map(tf=><button key={tf} className={timeframe===tf?"active":""} onClick={()=>chooseTimeframe(tf)}>{tf.toUpperCase()}</button>)}</div>
          </div>
          <div className="chart-tool-right"><span className="chart-provider">TRADINGVIEW</span><button className="icon-button" onClick={()=>void refresh()} title="Refresh"><RefreshCw size={14}/></button></div>
        </div>
        <div className={cls("chart-grid", "layout-"+layout)}>
          {activeSlots.map((symbol,index)=><div className={cls("chart-panel",activeChart===index&&"active-chart")} key={index}>
            {chartHeader(symbol,index)}
            {openOrders.filter(o=>o.symbol===symbol).length>0&&<div className="chart-position-overlay">
              {openOrders.filter(o=>o.symbol===symbol).map(o=><div className={cls("chart-position-chip",o.side==="BUY"?"buy":"sell")} key={o.id}>
                <span>{o.side} {fmt(o.lots,2)} LOT</span>
                <b>{o.floating_pnl==null?"P/L —":(o.floating_pnl>=0?"+":"")+moneyPnl(o.floating_pnl)}</b>
                <small>Entry {fmt(o.entry_price,state?.instruments.find(i=>i.symbol===symbol)?.precision??2)} · Mark {fmt(o.current_price,state?.instruments.find(i=>i.symbol===symbol)?.precision??2)}</small>
              </div>)}
            </div>}
            <TradingChart symbol={symbol} timeframe={timeframe} theme={theme} selected={activeChart===index} onSelect={()=>{setActiveChart(index);setSelectedSymbol(symbol);}}/>
          </div>)}
        </div>
        <div className="chart-statusbar"><span><i className={cls("status-led",(!selectedQuote||selectedQuote.is_stale)&&"stale")}/>{selectedQuote?.source||(selectedInstrument?.category==="Crypto"?"Waiting for a Coinbase Exchange quote":"Twelve Data key required in Supabase Edge Function secrets")}</span><span>{selectedQuote?.price_as_of?"Price as of "+stamp(selectedQuote.price_as_of):"No provider timestamp"} · Snapshot {snapshotAgeSeconds==null?"—":snapshotAgeSeconds+"s"} ago</span></div>
      </section>

      <aside className={cls("order-panel",showTicket&&"mobile-open")}>
        <div className="order-panel-head"><div><span className="overline">ORDER TICKET</span><h2>New Order</h2></div><button className="icon-button mobile-ticket-close" onClick={()=>setShowTicket(false)}><X size={17}/></button><button className="icon-button" onClick={()=>{setLots("0.01");setStopLoss("");setTakeProfit("");setPendingPrice("");}} aria-label="Reset form"><RefreshCw size={15}/></button></div>
        <div className="order-modes">
          <button className={orderMode==="regular"?"active":""} onClick={()=>chooseMode("regular")}>Regular form</button>
          <button className={orderMode==="one-click"?"active":""} onClick={()=>chooseMode("one-click")}>One-click</button>
          <button className={orderMode==="risk-calculator"?"active":""} onClick={()=>chooseMode("risk-calculator")}>Risk calculator</button>
        </div>
        <div className="ticket-instrument"><span className="ticket-asset-mark">{selectedSymbol.slice(0,2)}</span><div><b>{selectedSymbol}</b><small>{selectedInstrument?.name||"Market instrument"}</small></div><span className="ticket-leverage">1:{selectedInstrument?.leverage||2000}</span></div>
        <div className="bid-ask-box">
          <div><small>SELL / BID</small><b className="sell-text">{selectedQuote?fmt(selectedQuote.bid,selectedInstrument?.precision??2):"—"}</b></div>
          <span className="spread-value">{selectedQuote?fmt(selectedQuote.spread,selectedInstrument?.precision??2)+" spread":"Spread —"}</span>
          <div><small>BUY / ASK</small><b className="buy-text">{selectedQuote?fmt(selectedQuote.ask,selectedInstrument?.precision??2):"—"}</b></div>
        </div>
        <div className="market-pending-tabs"><button className={orderType==="MARKET"?"active":""} onClick={()=>setOrderType("MARKET")}>Market</button><button className={orderType!=="MARKET"?"active":""} onClick={()=>setOrderType(orderType==="MARKET"?"LIMIT":orderType)} >Pending</button></div>
        {orderType!=="MARKET"&&<div className="pending-type"><button className={orderType==="LIMIT"?"active":""} onClick={()=>setOrderType("LIMIT")}>Limit</button><button className={orderType==="STOP"?"active":""} onClick={()=>setOrderType("STOP")}>Stop</button></div>}
        <div className="ticket-fields">
          <label>VOLUME <span>LOTS</span><div className="stepper-input"><button onClick={()=>setLots(v=>String(Math.max(.01,Number(v)-.01).toFixed(2)))} aria-label="Decrease volume"><Minus size={13}/></button><input type="number" inputMode="decimal" min="0.01" max="100" step="0.01" value={lots} onChange={e=>setLots(e.target.value)}/><button onClick={()=>setLots(v=>String(Math.min(100,Number(v)+.01).toFixed(2)))} aria-label="Increase volume"><Plus size={13}/></button></div><div className="ticket-lot-presets" aria-label="Quick volume presets">{["0.01","0.05","0.10","0.50","1.00"].map(value=><button type="button" key={value} className={Number(lots)===Number(value)?"active":""} onClick={()=>setLots(value)}>{value}</button>)}</div></label>
          {orderType!=="MARKET"&&<label>PRICE<input type="number" step="any" value={pendingPrice} onChange={e=>setPendingPrice(e.target.value)} placeholder="Trigger price"/></label>}
          <div className="ticket-input-row"><label>TAKE PROFIT <input type="number" step="any" value={takeProfit} onChange={e=>setTakeProfit(e.target.value)} placeholder="Optional"/></label><label>STOP LOSS <input type="number" step="any" value={stopLoss} onChange={e=>setStopLoss(e.target.value)} placeholder="Optional"/></label></div>
        </div>
        {orderMode==="risk-calculator"&&<div className="risk-calculator-box">
          <div className="risk-calc-title"><Shield size={14}/> RISK CALCULATOR</div>
          <div className="risk-calc-fields"><label>Risk %<input type="number" min="0.1" max="10" step="0.1" value={riskPercent} onChange={e=>setRiskPercent(e.target.value)}/></label><label>SL distance (price units)<input type="number" min="0.00001" step="any" value={riskDistance} onChange={e=>setRiskDistance(e.target.value)}/></label></div>
          <div className="risk-suggestion"><span>Suggested volume</span><b>{fmt(suggestedLots,2)} lots</b></div>
        </div>}
        <div className="ticket-info-grid"><div><small>EST. MARGIN</small><b>{selectedQuote&&selectedInstrument&&selectedUsdConversion!=null?money(selectedQuote.mid*selectedInstrument.contractSize*Number(orderMode==="risk-calculator"?suggestedLots:lots||0)*selectedUsdConversion/selectedInstrument.leverage):"—"}</b></div><div><small>FREE MARGIN</small><b>{money(state?.account.free_margin)}</b></div></div>
        <div className="ticket-actions">
          <button ref={sellActionRef} className="ticket-sell" aria-label={"Submit paper Sell for "+selectedSymbol} disabled={!canTrade||(orderMode==="risk-calculator"?suggestedLots<0.01:(!Number.isFinite(Number(lots))||Number(lots)<0.01||Number(lots)>100))} onClick={()=>void placeOrder("SELL")}><span>Sell</span><b>{selectedQuote?fmt(selectedQuote.bid,selectedInstrument?.precision??2):"—"}</b></button>
          <button ref={buyActionRef} className="ticket-buy" aria-label={"Submit paper Buy for "+selectedSymbol} disabled={!canTrade||(orderMode==="risk-calculator"?suggestedLots<0.01:(!Number.isFinite(Number(lots))||Number(lots)<0.01||Number(lots)>100))} onClick={()=>void placeOrder("BUY")}><span>Buy</span><b>{selectedQuote?fmt(selectedQuote.ask,selectedInstrument?.precision??2):"—"}</b></button>
        </div>
        {orderMode==="one-click"&&<div className="one-click-warning"><Zap size={12}/> One-click is active. Price buttons submit orders immediately.</div>}
        {state?.account.trading_paused&&<div className="trading-paused-note"><Shield size={13}/> Kill Switch is active. New orders are paused.</div>}
        <div className="ticket-footer-note">{selectedQuote?.execution_available?"Paper execution · simulated fills at "+selectedQuote.provider+" bid/ask":selectedInstrument?.category==="Crypto"?"Crypto quote unavailable · refresh the Coinbase Exchange feed":"Trading locked · add a licensed Twelve Data feed for this market"}</div>
      </aside>
    </div>

    <section className={cls("bottom-terminal-panel",showBottom?"":"collapsed")}>
      <div className="bottom-panel-top">
        <div className="bottom-tabs">
          {(["open","pending","closed","alerts"] as PanelTab[]).map(t=><button key={t} className={panelTab===t?"active":""} onClick={()=>{setPanelTab(t);setShowBottom(true);}}>
            {t==="open"?"Open":t==="pending"?"Pending":t==="closed"?"Closed":"Alerts"}
            <span>{t==="open"?openOrders.length:t==="pending"?pendingOrders.length:t==="closed"?(state?.closed.length||0):(state?.alerts.length||0)}</span>
          </button>)}
        </div>
        <div className="bottom-panel-actions"><span className="bottom-panel-clock"><Clock size={12}/> {lastUpdated||"—"}</span><button className="icon-button" onClick={()=>setShowBottom(v=>!v)} aria-label="Toggle bottom panel">{showBottom?<ChevronDown size={16}/>:<ChevronRight size={16}/>}</button></div>
      </div>
      {showBottom&&<div className="bottom-panel-content">
        {panelTab==="alerts"?<div className="alerts-panel">
          <form className="alert-create-form" onSubmit={createAlert}>
            <b>New price alert</b>
            <select value={alertSymbol} onChange={e=>setAlertSymbol(e.target.value)}>{(state?.instruments||[]).map(i=><option key={i.symbol} value={i.symbol}>{i.symbol}</option>)}</select>
            <select value={alertCondition} onChange={e=>setAlertCondition(e.target.value as any)}><option value="ABOVE">Crosses above</option><option value="BELOW">Crosses below</option></select>
            <input type="number" step="any" required value={alertPrice} onChange={e=>setAlertPrice(e.target.value)} placeholder="Target price"/>
            <button type="submit"><Plus size={14}/> Add alert</button>
          </form>
          <div className="alerts-list">{(state?.alerts||[]).map(a=><div className="alert-row" key={a.id}><span className={cls("alert-indicator",a.status)}/><b>{a.symbol}</b><span>{a.condition==="ABOVE"?"Above":"Below"} {fmt(a.target_price,4)}</span><span className={cls("alert-state",a.status)}>{a.status.toUpperCase()}</span>{a.status==="active"&&<button onClick={()=>cancelAlert(a.id)} aria-label="Cancel alert"><X size={14}/></button>}</div>)}{!state?.alerts.length&&<div className="panel-empty">No price alerts yet.</div>}</div>
        </div>:<div className="orders-table-wrap"><table className="orders-table">
          <thead><tr><th>SYMBOL</th><th>TYPE</th><th>VOLUME</th><th>OPEN PRICE</th><th>CURRENT / CLOSE</th><th>SL</th><th>TP</th><th>PROFIT (USD)</th><th>ACTION</th></tr></thead>
          <tbody>
            {(panelTab==="closed"?(state?.closed||[]):visibleOrders).map(o=>{
              const pnl=panelTab==="closed"?o.realized_profit:o.floating_pnl;
              return <tr key={o.id}>
                <td><b>{o.symbol}</b><small className={o.side==="BUY"?"buy-text":"sell-text"}>{o.side}</small></td>
                <td>{o.order_type}{o.status==="pending"?" · Pending":""}</td>
                <td>{fmt(o.lots,2)}</td>
                <td>{fmt(o.entry_price,4)}</td>
                <td>{fmt(panelTab==="closed"?o.exit_price:o.current_price,4)}</td>
                <td>{fmt(o.stop_loss,4)}</td>
                <td>{fmt(o.take_profit,4)}</td>
                <td className={cls("pnl-cell",pnl==null?"":pnl>=0?"positive":"negative")}>{pnl==null?"—":moneyPnl(pnl)}</td>
                <td>{o.status==="open"?<button className="close-order" onClick={()=>closeOrder(o.id)}>Close</button>:o.status==="pending"?<button className="cancel-order" onClick={()=>cancelOrder(o.id)}>Cancel</button>:<span className="muted-cell">Closed</span>}</td>
              </tr>;
            })}
            {!((panelTab==="closed"?(state?.closed||[]):visibleOrders).length)&&<tr><td colSpan={9}><div className="panel-empty">No {panelTab} trades to display.</div></td></tr>}
          </tbody>
        </table></div>}
      </div>}
    </section>

    <footer className="account-summary-bar">
      <div className="summary-cell summary-equity"><small>Equity</small><b>{money(state?.account.equity)}</b></div>
      <div className="summary-cell summary-free"><small>Free Margin</small><b>{money(state?.account.free_margin)}</b></div>
      <div className="summary-cell summary-balance"><small>Balance</small><b>{money(state?.account.balance)}</b></div>
      <div className="summary-cell summary-credit"><small>Credit</small><b>{money(state?.account.credit)}</b></div>
      <div className="summary-cell summary-margin"><small>Margin</small><b>{money(state?.account.margin)}</b></div>
      <div className="summary-cell summary-level"><small>Margin Level</small><b>{fmt(state?.account.margin_level,2)}%</b></div>
      <div className="summary-cell summary-live"><small>Live P/L</small><b className={floatingPnl>=0?"positive":"negative"}>{floatingPnl>=0?"+":""}{moneyPnl(floatingPnl)}</b></div>
      <div className="summary-cell summary-total"><small>Total P/L, USD</small><b className={totalPnl>=0?"positive":"negative"}>{totalPnl>=0?"+":""}{moneyPnl(totalPnl)}</b></div>
      <button className="close-all-button" disabled={!openOrders.length} onClick={closeAll}>Close all</button>
    </footer>

    <div className="mobile-bottom-nav">
      <button onClick={()=>setShowWatchlist(v=>!v)}><PanelLeft size={17}/><span>Markets</span></button>
      <button onClick={()=>setShowTicket(v=>!v)}><SlidersHorizontal size={17}/><span>Trade</span></button>
      <button onClick={()=>setShowBottom(v=>!v)}><Activity size={17}/><span>Positions</span></button>
      <button onClick={()=>{setPanelTab("alerts");setShowBottom(true);}}><Bell size={17}/><span>Alerts</span></button>
      <button onClick={killSwitch}><Shield size={17}/><span>Pause</span></button>
    </div>
  </main>;
}
