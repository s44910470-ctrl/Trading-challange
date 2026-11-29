"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, Check, ChevronDown, Clock3,
  Crown, Download, History, LogOut, Moon, Pause, Play, RefreshCw, RotateCcw, Settings,
  Shield, Sun, TrendingUp, Trophy, Wallet, X, Maximize2, LineChart,
  ChartCandlestick, SlidersHorizontal, BookOpen, Save, Trash2, PencilLine, ImagePlus, Search, Briefcase, Info, Menu, Zap
} from "lucide-react";

type Quote={mid:number;bid:number;ask:number;spread:number;source:string;price_as_of:string;is_stale:boolean;received_at:string};
type Trader={id:string;display_name:string;balance:number;equity:number;return_pct:number;drawdown_pct:number;margin_used:number};
type PaperTrade={id:string;side:"BUY"|"SELL";order_type:"MARKET"|"LIMIT"|"STOP";status:"pending"|"open"|"closed"|"cancelled";lots:number;trigger_price:number|null;entry_price:number|null;exit_price:number|null;stop_loss:number|null;take_profit:number|null;realized_profit:number|null;opened_at:string|null;closed_at:string|null;created_at:string};
type RiskSnapshot={enabled:boolean;can_trade:boolean;profile:{max_risk_per_trade_pct:number;max_daily_loss_pct:number;max_total_drawdown_pct:number;max_open_positions:number;max_total_lots:number;max_margin_pct:number;require_stop_loss:boolean};metrics:{balance:number;equity:number;floating_pnl:number;daily_pnl:number;daily_loss_limit:number;total_pnl:number;total_loss_limit:number;margin_used:number;margin_pct:number;open_positions:number;pending_orders:number;total_open_lots:number};blocked_reasons:string[];recent_events:{id:number;event_type:string;message:string;details:Record<string,unknown>;created_at:string}[];day_reset_timezone:string};
type ArenaState={role:"participant"|"admin";me:Trader|null;leaderboard:Trader[];myTrades:PaperTrade[];quote:Quote|null;risk:RiskSnapshot|null;competition:{id:string;name:string;status:"draft"|"running"|"completed";is_paused:boolean;starts_at:string|null;ends_at:string|null;max_duration_minutes:number;completed_at:string|null;winner_metric:string;contract_size_oz:number;leverage:number};server_time:string};
type Candle={time:string;open:number;high:number;low:number;close:number;volume?:number};
type JournalEntry={id:string;title:string;market:string;direction:"BUY"|"SELL"|"NO_TRADE";timeframe:string;strategy:string;setup:string;trade_date:string;entry_price:number|null;exit_price:number|null;stop_loss:number|null;take_profit:number|null;outcome:"WIN"|"LOSS"|"BREAKEVEN"|"NO_TRADE";emotion:string;discipline_score:number|null;mistakes:string[];notes:string;chart_image_url:string|null;paper_trade_id:string|null;created_at:string};
type JournalDraft={title:string;market:string;direction:"BUY"|"SELL"|"NO_TRADE";timeframe:string;strategy:string;setup:string;trade_date:string;entry_price:string;exit_price:string;stop_loss:string;take_profit:string;outcome:"WIN"|"LOSS"|"BREAKEVEN"|"NO_TRADE";emotion:string;discipline_score:string;mistakes:string;notes:string;chart_image_url:string;paper_trade_id:string};
type Tab="Trade"|"Performance"|"Positions"|"History"|"Risk"|"Journal"|"Arena"|"Settings";
type InstrumentGroup="Metals"|"Forex"|"Indices";
type Instrument={symbol:string;name:string;group:InstrumentGroup;tvSymbol:string;description:string};
const INSTRUMENTS:Instrument[]=[
  {symbol:"XAUUSD",name:"Gold / US Dollar",group:"Metals",tvSymbol:"OANDA:XAUUSD",description:"Paper execution enabled"},
  {symbol:"EURUSD",name:"Euro / US Dollar",group:"Forex",tvSymbol:"OANDA:EURUSD",description:"Major"},
  {symbol:"GBPUSD",name:"Pound / US Dollar",group:"Forex",tvSymbol:"OANDA:GBPUSD",description:"Major"},
  {symbol:"USDJPY",name:"US Dollar / Yen",group:"Forex",tvSymbol:"OANDA:USDJPY",description:"Major"},
  {symbol:"AUDUSD",name:"Australian Dollar / US Dollar",group:"Forex",tvSymbol:"OANDA:AUDUSD",description:"Major"},
  {symbol:"USDCAD",name:"US Dollar / Canadian Dollar",group:"Forex",tvSymbol:"OANDA:USDCAD",description:"Major"},
  {symbol:"USDCHF",name:"US Dollar / Swiss Franc",group:"Forex",tvSymbol:"OANDA:USDCHF",description:"Major"},
  {symbol:"NZDUSD",name:"New Zealand Dollar / US Dollar",group:"Forex",tvSymbol:"OANDA:NZDUSD",description:"Major"},
  {symbol:"EURGBP",name:"Euro / Pound",group:"Forex",tvSymbol:"OANDA:EURGBP",description:"Cross"},
  {symbol:"EURJPY",name:"Euro / Yen",group:"Forex",tvSymbol:"OANDA:EURJPY",description:"Cross"},
  {symbol:"GBPJPY",name:"Pound / Yen",group:"Forex",tvSymbol:"OANDA:GBPJPY",description:"Cross"},
  {symbol:"US30",name:"Dow Jones 30",group:"Indices",tvSymbol:"CAPITALCOM:US30",description:"US index"},
  {symbol:"US500",name:"S&P 500",group:"Indices",tvSymbol:"CAPITALCOM:US500",description:"US index"},
  {symbol:"NAS100",name:"Nasdaq 100",group:"Indices",tvSymbol:"CAPITALCOM:US100",description:"US index"},
  {symbol:"GER40",name:"Germany 40",group:"Indices",tvSymbol:"CAPITALCOM:DE40",description:"European index"},
  {symbol:"UK100",name:"UK 100",group:"Indices",tvSymbol:"CAPITALCOM:UK100",description:"UK index"},
  {symbol:"JP225",name:"Japan 225",group:"Indices",tvSymbol:"CAPITALCOM:JPN225",description:"Asia index"},
  {symbol:"NIFTY50",name:"Nifty 50",group:"Indices",tvSymbol:"NSE:NIFTY",description:"India index"},
  {symbol:"BANKNIFTY",name:"Nifty Bank",group:"Indices",tvSymbol:"NSE:BANKNIFTY",description:"India index"},
  {symbol:"SENSEX",name:"BSE Sensex",group:"Indices",tvSymbol:"BSE:SENSEX",description:"India index"}
];
const newJournalDraft=():JournalDraft=>({title:"",market:"XAUUSD",direction:"BUY",timeframe:"5m",strategy:"",setup:"",trade_date:"",entry_price:"",exit_price:"",stop_loss:"",take_profit:"",outcome:"NO_TRADE",emotion:"",discipline_score:"",mistakes:"",notes:"",chart_image_url:"",paper_trade_id:""});
const endpoint=(process.env.NEXT_PUBLIC_SUPABASE_URL||"").replace(/\/$/,"")+"/functions/v1/arena-api";
const apiKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"";
const fmt=(v:number|undefined|null,d=2)=>v==null||!Number.isFinite(Number(v))?"—":Number(v).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const cash=(v:number|undefined|null)=>(Number(v??0)<0?"-$":"$")+fmt(Math.abs(Number(v??0)));
const stamp=(v:string|null|undefined)=>v?new Date(v).toLocaleString([],{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}):"—";
const localDateTime=(v:string)=>{const d=new Date(v);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);};
const cls=(...x:(string|false|undefined|null)[])=>x.filter(Boolean).join(" ");

async function request<T=any>(code:string,body:Record<string,unknown>):Promise<T>{
  if(!endpoint.startsWith("https://")||!apiKey)throw new Error("Backend configuration is missing. Check GitHub Pages Actions variables.");
  const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","apikey":apiKey,"x-arena-code":code},body:JSON.stringify(body),cache:"no-store"});
  const data=await res.json().catch(()=>({error:"Invalid server response"}));
  if(!res.ok)throw new Error(data.error||"Request failed ("+res.status+")");
  return data as T;
}
function Metric({label,value,detail,positive,icon}:{label:string;value:string;detail:string;positive?:boolean;icon:React.ReactNode}){
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><span className="metric-icon">{icon}</span></div><div className="metric-value">{value}</div><div className={cls("metric-detail",positive===undefined?"":positive?"positive":"negative")}>{detail}</div></div>;
}
function CandleChart({candles,quote}:{candles:Candle[];quote:Quote|null}){
  const W=1080,H=470,top=20,bottom=35,left=12,right=86,useful=candles.slice(-105);
  if(!useful.length)return <div className="chart-empty"><LineChart size={30}/><b>Waiting for chart history</b><small>Trying the selected free gold reference feed.</small></div>;
  const hi=Math.max(...useful.map(x=>x.high),quote?.ask||0),lo=Math.min(...useful.map(x=>x.low),quote?.bid||Infinity),range=Math.max(.01,hi-lo),xStep=(W-left-right)/useful.length,candleW=Math.max(2,Math.min(9,xStep*.58));
  const y=(p:number)=>top+(hi-p)/range*(H-top-bottom),levels=[hi,hi-range*.75,hi-range*.5,hi-range*.25,lo];
  return <svg viewBox={"0 0 "+W+" "+H} className="chart-svg" role="img" aria-label="XAUUSD candlestick chart">
    {levels.map((v,i)=><g key={i}><line x1={left} y1={y(v)} x2={W-right} y2={y(v)} stroke="var(--chart-grid)" strokeDasharray="4 6"/><text x={W-75} y={y(v)+4} fill="var(--muted)" fontSize="12">{fmt(v)}</text></g>)}
    {useful.map((c,i)=>{const cx=left+i*xStep+xStep/2,up=c.close>=c.open,color=up?"var(--green)":"var(--red)",by=y(Math.max(c.open,c.close)),bh=Math.max(1.5,Math.abs(y(c.open)-y(c.close)));return <g key={c.time+i}><line x1={cx} y1={y(c.high)} x2={cx} y2={y(c.low)} stroke={color} strokeWidth="1.3"/><rect x={cx-candleW/2} y={by} width={candleW} height={bh} rx="1" fill={color}/></g>})}
    {quote&&<g><line x1={left} x2={W-right} y1={y(quote.mid)} y2={y(quote.mid)} stroke="var(--gold)" strokeWidth="1.5" strokeDasharray="6 5"/><rect x={W-right+6} y={y(quote.mid)-12} width="74" height="24" rx="5" fill="var(--gold)"/><text x={W-right+43} y={y(quote.mid)+4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#17120a">{fmt(quote.mid)}</text></g>}
    <text x={left} y={H-8} fill="var(--muted)" fontSize="11">{stamp(useful[0].time)}</text><text x={W-right} y={H-8} textAnchor="end" fill="var(--muted)" fontSize="11">{stamp(useful[useful.length-1].time)}</text>
  </svg>;
}
function EquityCurve({trades}:{trades:PaperTrade[]}){
  const closed=[...trades].filter(t=>t.status==="closed").sort((a,b)=>new Date(a.closed_at||a.created_at).getTime()-new Date(b.closed_at||b.created_at).getTime());
  let balance=50;const values=[50,...closed.map(t=>(balance+=Number(t.realized_profit||0)))],lo=Math.min(...values,50),hi=Math.max(...values,50),span=Math.max(1,hi-lo),W=700,H=190;
  const pts=values.map((v,i)=>(i/Math.max(1,values.length-1)*W)+","+(H-((v-lo)/span)*(H-20)-10)).join(" ");
  return <div className="equity-wrap"><svg viewBox={"0 0 "+W+" "+H} className="equity-svg"><line x1="0" y1={H-10} x2={W} y2={H-10} stroke="var(--chart-grid)"/><polyline points={pts} fill="none" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{values.map((v,i)=><circle key={i} cx={i/Math.max(1,values.length-1)*W} cy={H-((v-lo)/span)*(H-20)-10} r="3" fill="var(--gold)"/>)}</svg><div className="equity-axis"><span>Start $50</span><span>{closed.length} closed trades</span><b>{cash(values[values.length-1])}</b></div></div>;
}
function TradeRow({trade,quote,onClose,onCancel,onModify,busy}:{trade:PaperTrade;quote:Quote|null;onClose:(id:string)=>void;onCancel:(id:string)=>void;onModify:(id:string,stop:string,take:string,trigger:string)=>void;busy:boolean}){
  const [editing,setEditing]=useState(false);
  const [stop,setStop]=useState(trade.stop_loss==null?"":String(trade.stop_loss));
  const [take,setTake]=useState(trade.take_profit==null?"":String(trade.take_profit));
  const [trigger,setTrigger]=useState(trade.trigger_price==null?"":String(trade.trigger_price));
  useEffect(()=>{setStop(trade.stop_loss==null?"":String(trade.stop_loss));setTake(trade.take_profit==null?"":String(trade.take_profit));},[trade.stop_loss,trade.take_profit]);
  const live=trade.status==="open"&&quote&&trade.entry_price!=null?((trade.side==="BUY"?quote.bid:quote.ask)-trade.entry_price)*100*Number(trade.lots)*(trade.side==="BUY"?1:-1):null;
  const pnl=trade.status==="closed"?Number(trade.realized_profit||0):live;
  return <div className="trade-row-wrap"><div className="trade-row">
    <div className={cls("trade-side",trade.side==="BUY"?"buy":"sell")}>{trade.side==="BUY"?<ArrowUpRight size={15}/>:<ArrowDownRight size={15}/>}<b>{trade.side}</b></div>
    <div className="trade-detail"><b>XAUUSD · {fmt(trade.lots,2)} lots</b><span>{trade.order_type} · {trade.status.toUpperCase()} · {trade.status==="pending"?"Trigger "+fmt(trade.trigger_price):"Entry "+fmt(trade.entry_price)}</span><small>{stamp(trade.opened_at||trade.created_at)} {trade.stop_loss?"· SL "+fmt(trade.stop_loss):""} {trade.take_profit?"· TP "+fmt(trade.take_profit):""}</small></div>
    <div className="trade-pnl"><b className={pnl==null?"":pnl>=0?"positive":"negative"}>{pnl==null?"—":cash(pnl)}</b><span>{trade.status==="closed"?"Realized":trade.status==="pending"?"Waiting":"Floating"}</span></div>
    <div className="trade-row-actions">{(trade.status==="open"||trade.status==="pending")&&<button onClick={()=>setEditing(v=>!v)} disabled={busy}>{editing?"Hide":"SL / TP"}</button>}{trade.status==="open"&&<button className="close-position-btn" onClick={()=>onClose(trade.id)} disabled={busy}>Close</button>}{trade.status==="pending"&&<button onClick={()=>onCancel(trade.id)} disabled={busy}>Cancel</button>}</div>
  </div>{editing&&<form className="position-protection" onSubmit={e=>{e.preventDefault();onModify(trade.id,stop,take,trigger);setEditing(false);}}>{trade.status==="pending"&&<label>ORDER PRICE<input type="number" step="0.01" value={trigger} onChange={e=>setTrigger(e.target.value)} placeholder="Order price"/></label>}<label>STOP LOSS<input type="number" step="0.01" value={stop} onChange={e=>setStop(e.target.value)} placeholder="No SL"/></label><label>TAKE PROFIT<input type="number" step="0.01" value={take} onChange={e=>setTake(e.target.value)} placeholder="No TP"/></label><button type="submit" disabled={busy}>Save protection</button></form>}</div>;
}
function TradeTable({trades,quote,onClose,onCancel,onModify,busy}:{trades:PaperTrade[];quote:Quote|null;onClose:(id:string)=>void;onCancel:(id:string)=>void;onModify:(id:string,stop:string,take:string,trigger:string)=>void;busy:boolean}){
  if(!trades.length)return <div className="table-empty"><Activity size={26}/><b>No trades yet</b><span>Your paper positions and orders will appear here.</span></div>;
  return <div className="trade-list">{trades.map(t=><TradeRow key={t.id} trade={t} quote={quote} onClose={onClose} onCancel={onCancel} onModify={onModify} busy={busy}/>)}</div>;
}


function ChartPositionOverlay({trades,quote,onClose,busy}:{trades:PaperTrade[];quote:Quote|null;onClose:(id:string)=>void;busy:boolean}) {
  const positions=trades.filter(t=>t.status==="open");
  if(!positions.length)return null;
  const pnlFor=(t:PaperTrade)=>{
    if(!quote||t.entry_price==null)return null;
    const exit=t.side==="BUY"?quote.bid:quote.ask;
    return (exit-t.entry_price)*100*Number(t.lots)*(t.side==="BUY"?1:-1);
  };
  const total=positions.reduce((sum,t)=>sum+(pnlFor(t)??0),0);
  return <div className="chart-position-overlay" aria-live="polite">
    <div className="chart-position-head">
      <span><i/> OPEN POSITIONS · {positions.length}</span>
      <b className={total>=0?"positive":"negative"}>{cash(total)}</b>
    </div>
    <div className="chart-position-list">
      {positions.slice(0,3).map(t=>{
        const pnl=pnlFor(t);
        return <div className="chart-position-item" key={t.id}>
          <div className={cls("chart-position-side",t.side==="BUY"?"buy":"sell")}>{t.side}</div>
          <div className="chart-position-info">
            <b>{fmt(t.lots,2)} lots</b>
            <small>Entry {fmt(t.entry_price)} · {t.stop_loss? "SL "+fmt(t.stop_loss):"No SL"}</small>
          </div>
          <b className={cls("chart-position-pnl",pnl==null?"":pnl>=0?"positive":"negative")}>{pnl==null?"—":cash(pnl)}</b>
          <button type="button" aria-label={"Close "+t.side+" position"} onClick={()=>onClose(t.id)} disabled={busy}>×</button>
        </div>;
      })}
      {positions.length>3&&<div className="chart-position-more">+{positions.length-3} more positions · see Positions tab</div>}
    </div>
  </div>;
}

export default function Home(){
  const [code,setCode]=useState(""),[inputCode,setInputCode]=useState(""),[state,setState]=useState<ArenaState|null>(null);
  const [candles,setCandles]=useState<Candle[]>([]),[chartSource,setChartSource]=useState(""),[chartMode,setChartMode]=useState<"tradingview"|"arena">("tradingview");
  const [timeframe,setTimeframe]=useState("1m"),[tab,setTab]=useState<Tab>("Trade"),[theme,setTheme]=useState<"dark"|"light">("dark");
  const [busy,setBusy]=useState(false),[refreshing,setRefreshing]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
  const [lots,setLots]=useState("0.01"),[orderType,setOrderType]=useState<"MARKET"|"LIMIT"|"STOP">("MARKET"),[trigger,setTrigger]=useState(""),[sl,setSl]=useState(""),[tp,setTp]=useState(""),[optionsOpen,setOptionsOpen]=useState(true);
  const [filter,setFilter]=useState<"all"|"open"|"pending"|"closed">("all"),[tick,setTick]=useState(Date.now()),[installPrompt,setInstallPrompt]=useState<any>(null),[chartFullscreen,setChartFullscreen]=useState(false);
  const [instrumentSymbol,setInstrumentSymbol]=useState("XAUUSD"),[instrumentQuery,setInstrumentQuery]=useState(""),[instrumentPickerOpen,setInstrumentPickerOpen]=useState(false);
  const [tradePopupOpen,setTradePopupOpen]=useState(false),[selectedOrderSide,setSelectedOrderSide]=useState<"BUY"|"SELL">("BUY");
  const [chartInfoTab,setChartInfoTab]=useState<"Chart"|"Info">("Chart"),[menuOpen,setMenuOpen]=useState(false);
  const [journalEntries,setJournalEntries]=useState<JournalEntry[]>([]);
  const [journalDraft,setJournalDraft]=useState<JournalDraft>(newJournalDraft);
  const [journalEditingId,setJournalEditingId]=useState<string|null>(null);
  const [journalLoading,setJournalLoading]=useState(false);
  const [journalSaving,setJournalSaving]=useState(false);

  const refresh=useCallback(async(currentCode=code)=>{if(!currentCode)return;setRefreshing(true);try{const data=await request<ArenaState>(currentCode,{action:"state"});setState(data);setError("");setTick(Date.now());}catch(e){setError(e instanceof Error?e.message:"Could not load arena");}finally{setRefreshing(false);}},[code]);
  const refreshJournal=useCallback(async(currentCode=code)=>{if(!currentCode)return;setJournalLoading(true);try{const data=await request<{entries:JournalEntry[]}>(currentCode,{action:"journal_list"});setJournalEntries(data.entries||[]);}catch(e){setError(e instanceof Error?e.message:"Could not load your journal");}finally{setJournalLoading(false);}},[code]);
  const loadChart=useCallback(async(currentCode=code,tf=timeframe)=>{if(!currentCode)return;try{const data=await request<{candles:Candle[];source:string}>(currentCode,{action:"chart",timeframe:tf});setCandles(data.candles||[]);setChartSource(data.source||"");}catch(e){setCandles([]);setChartSource(e instanceof Error?e.message:"Chart unavailable");}},[code,timeframe]);
  useEffect(()=>{const saved=sessionStorage.getItem("zuperior-arena-code");if(saved)setCode(saved);const handler=(event:Event)=>{event.preventDefault();setInstallPrompt(event as any);};window.addEventListener("beforeinstallprompt",handler);if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});return()=>window.removeEventListener("beforeinstallprompt",handler);},[]);
  useEffect(()=>{if(code)void refresh(code);},[code,refresh]);
  useEffect(()=>{if(!code||!state)return;if(instrumentSymbol!=="XAUUSD"){setCandles([]);setChartSource("Arena candle history is currently available for XAUUSD only.");return;}void loadChart(code,timeframe);const timer=window.setInterval(()=>void loadChart(code,timeframe),60000);return()=>window.clearInterval(timer);},[code,state?.competition.id,timeframe,loadChart,instrumentSymbol]);
  useEffect(()=>{if(!code)return;const timer=window.setInterval(()=>void refresh(code),15000);return()=>window.clearInterval(timer);},[code,refresh]);
  useEffect(()=>{if(code&&tab==="Journal")void refreshJournal(code);if(!code)setJournalEntries([]);},[code,tab,refreshJournal]);
  useEffect(()=>{const timer=window.setInterval(()=>setTick(Date.now()),1000);return()=>window.clearInterval(timer);},[]);
  useEffect(()=>{const fn=()=>setChartFullscreen(Boolean(document.fullscreenElement));document.addEventListener("fullscreenchange",fn);return()=>document.removeEventListener("fullscreenchange",fn);},[]);

  const me=state?.me,leaderboard=state?.leaderboard||[];
  const selectedInstrument=useMemo(()=>INSTRUMENTS.find(item=>item.symbol===instrumentSymbol)||INSTRUMENTS[0],[instrumentSymbol]);
  const filteredInstruments=useMemo(()=>{const q=instrumentQuery.trim().toLowerCase();return INSTRUMENTS.filter(item=>!q||item.symbol.toLowerCase().includes(q)||item.name.toLowerCase().includes(q)||item.group.toLowerCase().includes(q));},[instrumentQuery]);
  const isGoldTradeable=selectedInstrument.symbol==="XAUUSD";
  const active=useMemo(()=>state?.myTrades.filter(t=>t.status==="open"||t.status==="pending")||[],[state]);
  const closed=useMemo(()=>state?.myTrades.filter(t=>t.status==="closed")||[],[state]);
  const filtered=useMemo(()=>state?.myTrades.filter(t=>filter==="all"||t.status===filter)||[],[state,filter]);
  const floating=useMemo(()=>active.reduce((sum,t)=>{if(t.status!=="open"||!state?.quote||t.entry_price==null)return sum;const exit=t.side==="BUY"?state.quote.bid:state.quote.ask;return sum+(exit-t.entry_price)*100*Number(t.lots)*(t.side==="BUY"?1:-1);},0),[active,state?.quote]);
  const secondsLeft=state?.competition.ends_at?Math.max(0,Math.floor((Date.parse(state.competition.ends_at)-(state.competition.is_paused?Date.parse(state.server_time):tick))/1000)):0;
  const clock=String(Math.floor(secondsLeft/3600)).padStart(2,"0")+":"+String(Math.floor(secondsLeft%3600/60)).padStart(2,"0")+":"+String(secondsLeft%60).padStart(2,"0");
  const running=state?.competition.status==="running"&&!state.competition.is_paused,isAdmin=state?.role==="admin";
  const risk=state?.risk||null;
  const quickTradeAvailable=isGoldTradeable&&!isAdmin&&running&&Boolean(state?.quote&&!state.quote.is_stale)&&risk?.can_trade===true;
  const validLots=Number.isFinite(Number(lots))&&Number(lots)>=0.01&&Number(lots)<=5;
  const validTrigger=orderType==="MARKET"||(Number.isFinite(Number(trigger))&&Number(trigger)>0);
  const riskPreview=(side:"BUY"|"SELL")=>{
    const quote=state?.quote,qty=Number(lots),reference=orderType==="MARKET"?(side==="BUY"?quote?.ask:quote?.bid):Number(trigger);
    const stopValue=Number(sl),hasStop=sl.trim()!==""&&Number.isFinite(stopValue)&&stopValue>0;
    const validStop=hasStop&&reference!=null&&(side==="BUY"?stopValue<reference:stopValue>reference);
    const plannedRisk=validStop&&state?Math.abs(Number(reference)-stopValue)*state.competition.contract_size_oz*qty:null;
    const allowedRisk=(me?.equity||0)*(risk?.profile.max_risk_per_trade_pct||0)/100;
    const requiredMargin=quote&&state?quote.mid*state.competition.contract_size_oz*qty/state.competition.leverage:0;
    const projectedMarginPct=risk&&risk.metrics.equity>0?(risk.metrics.margin_used+requiredMargin)/risk.metrics.equity*100:Infinity;
    const projectedLots=(risk?.metrics.total_open_lots||0)+qty;
    const projectedOrders=(risk?.metrics.open_positions||0)+(risk?.metrics.pending_orders||0)+1;
    const marginAllowed=projectedMarginPct<=(risk?.profile.max_margin_pct||0);
    const lotsAllowed=projectedLots<=(risk?.profile.max_total_lots||0)+0.000001;
    const positionsAllowed=projectedOrders<=(risk?.profile.max_open_positions||0);
    const perTradeAllowed=plannedRisk!=null&&plannedRisk<=allowedRisk+0.000001;
    const stopAllowed=!risk?.profile.require_stop_loss||validStop;
    return {reference,plannedRisk,allowedRisk,projectedMarginPct,projectedLots,projectedOrders,marginAllowed,lotsAllowed,positionsAllowed,perTradeAllowed,stopAllowed,validStop};
  };
  const canPlace=(side:"BUY"|"SELL")=>{
    const preview=riskPreview(side);
    return isGoldTradeable&&!isAdmin&&busy===false&&running&&Boolean(state?.quote&&!state.quote.is_stale)&&validLots&&validTrigger&&risk?.can_trade===true&&preview.stopAllowed&&(!risk?.profile.require_stop_loss||preview.validStop)&&preview.perTradeAllowed&&preview.marginAllowed&&preview.lotsAllowed&&preview.positionsAllowed;
  };
  const realized=closed.reduce((a,t)=>a+Number(t.realized_profit||0),0),wins=closed.filter(t=>Number(t.realized_profit||0)>0).length,losses=closed.filter(t=>Number(t.realized_profit||0)<0).length,winRate=closed.length?wins/closed.length*100:0;
  const grossProfit=closed.reduce((sum,t)=>sum+Math.max(0,Number(t.realized_profit||0)),0);
  const grossLoss=closed.reduce((sum,t)=>sum+Math.abs(Math.min(0,Number(t.realized_profit||0))),0);
  const profitFactor=grossLoss>0?grossProfit/grossLoss:null;
  const expectancy=closed.length?realized/closed.length:null;
  const averageWin=wins?grossProfit/wins:null;
  const averageLoss=losses?grossLoss/losses:null;
  const nav:{name:Tab;label:string;icon:React.ReactNode}[]=[{name:"Trade",label:"Trade",icon:<ChartCandlestick size={18}/>},{name:"Performance",label:"Performance",icon:<BarChart3 size={18}/>},{name:"Positions",label:"Positions",icon:<Activity size={18}/>},{name:"History",label:"History",icon:<History size={18}/>},...(isAdmin?[]:[{name:"Risk" as Tab,label:"Risk",icon:<Shield size={18}/>},{name:"Journal" as Tab,label:"Journal",icon:<BookOpen size={18}/>}]),{name:"Arena",label:"Arena",icon:<Trophy size={18}/> }];

  const login=async(e:React.FormEvent)=>{e.preventDefault();const value=inputCode.trim();if(!value)return;setBusy(true);setError("");try{const data=await request<ArenaState>(value,{action:"state"});sessionStorage.setItem("zuperior-arena-code",value);setCode(value);setState(data);setInputCode("");setTab("Trade");setNotice("Welcome to Zuperior Arena.");}catch(err){setError(err instanceof Error?err.message:"Invalid invite code");}finally{setBusy(false);}};
  const logout=()=>{sessionStorage.removeItem("zuperior-arena-code");setCode("");setState(null);setCandles([]);setJournalEntries([]);setJournalDraft(newJournalDraft());setJournalEditingId(null);setNotice("");setError("");setChartFullscreen(false);setTradePopupOpen(false);setInstrumentSymbol("XAUUSD");setMenuOpen(false);};
  const doAction=async(body:Record<string,unknown>,success:string)=>{if(!code)return;setBusy(true);setError("");setNotice("");try{const data=await request<any>(code,body);if(data.state)setState(data.state);else if(data.role)setState(data as ArenaState);else await refresh(code);setNotice(success);}catch(e){setError(e instanceof Error?e.message:"Action failed");}finally{setBusy(false);}};
  const placeOrder=(side:"BUY"|"SELL")=>{if(!isGoldTradeable||!state?.quote)return;void doAction({action:"place_order",side,order_type:orderType,lots:Number(lots),trigger_price:trigger||null,stop_loss:sl||null,take_profit:tp||null},orderType==="MARKET"?side+" paper position opened.":side+" pending order placed.");};
  const modifyTrade=(id:string,stop_loss:string,take_profit:string,trigger_price:string)=>void doAction({action:"modify_trade",trade_id:id,stop_loss,take_profit,trigger_price},"Order protection / pending price updated.");
  const saveJournal=async(e:React.FormEvent)=>{e.preventDefault();if(!code)return;setJournalSaving(true);setError("");setNotice("");try{const payload={...journalDraft,trade_date:journalDraft.trade_date||null,paper_trade_id:journalDraft.paper_trade_id||null,mistakes:journalDraft.mistakes.split(",").map(v=>v.trim()).filter(Boolean)};const data=await request<{entry:JournalEntry}>(code,{action:journalEditingId?"journal_update":"journal_create",...(journalEditingId?{id:journalEditingId}:{}),...payload});setJournalEntries(old=>journalEditingId?[data.entry,...old.filter(v=>v.id!==journalEditingId)]:[data.entry,...old]);setJournalDraft(newJournalDraft());setJournalEditingId(null);setNotice(journalEditingId?"Journal entry updated.":"Journal entry saved.");}catch(e){setError(e instanceof Error?e.message:"Could not save journal entry");}finally{setJournalSaving(false);}};
  const editJournal=(entry:JournalEntry)=>{setJournalEditingId(entry.id);setJournalDraft({title:entry.title,market:entry.market,direction:entry.direction,timeframe:entry.timeframe,strategy:entry.strategy||"",setup:entry.setup||"",trade_date:entry.trade_date?localDateTime(entry.trade_date):"",entry_price:entry.entry_price==null?"":String(entry.entry_price),exit_price:entry.exit_price==null?"":String(entry.exit_price),stop_loss:entry.stop_loss==null?"":String(entry.stop_loss),take_profit:entry.take_profit==null?"":String(entry.take_profit),outcome:entry.outcome,emotion:entry.emotion||"",discipline_score:entry.discipline_score==null?"":String(entry.discipline_score),mistakes:(entry.mistakes||[]).join(", "),notes:entry.notes||"",chart_image_url:entry.chart_image_url||"",paper_trade_id:entry.paper_trade_id||""});setTab("Journal");};
  const deleteJournal=async(id:string)=>{if(!window.confirm("Delete this private journal entry?"))return;try{await request(code,{action:"journal_delete",id});setJournalEntries(old=>old.filter(v=>v.id!==id));setNotice("Journal entry deleted.");}catch(e){setError(e instanceof Error?e.message:"Could not delete journal entry");}};
  const adminAction=(command:string)=>{const messages:Record<string,string>={start:"Start the 48-hour challenge now?",pause:"Pause the challenge?",resume:"Resume the challenge?",end:"End the challenge and settle open positions?",reset:"Archive the current round and reset both balances to $50? This cannot be undone."};if(!window.confirm(messages[command]||"Continue?"))return;void doAction({action:"admin",command},"Admin action completed: "+command+".");};
  const doInstall=async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;setInstallPrompt(null);};
  const toggleFullscreen=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch{setChartFullscreen(v=>!v);}};

  if(!state)return <main className="login-screen" data-theme={theme}><div className="login-orb orb-one"/><div className="login-orb orb-two"/><div className="login-card"><div className="brand-mark"><Trophy size={24}/></div><div className="eyebrow">PRIVATE XAUUSD PAPER TRADING</div><h1>ZUPERIOR <span>ARENA</span></h1><p className="login-copy">A private 1v1 gold trading challenge. No broker. No real funds. Just your strategy.</p><div className="login-stats"><div><b>$50</b><small>Virtual balance</small></div><div><b>48H</b><small>Challenge limit</small></div><div><b>1v1</b><small>Private arena</small></div></div><form onSubmit={login} className="login-form"><label htmlFor="invite">Your private invite code</label><input id="invite" value={inputCode} onChange={e=>setInputCode(e.target.value)} placeholder="Paste your private invite code" autoComplete="off" spellCheck={false}/><button className="btn btn-primary btn-wide" disabled={busy||!inputCode.trim()}>{busy?<RefreshCw className="spin" size={17}/>:<Shield size={17}/>} Enter arena</button></form>{error&&<div className="alert error">{error}</div>}<div className="login-foot"><Shield size={13}/> Invite-only access · Virtual funds only · Private trades</div></div></main>;

  return <main className={cls("app-shell terminal-app",tab==="Trade"&&"trade-mode")} data-theme={theme}>
    {tab==="Trade"?<>
    <header className="arena-account-bar">
      <div className="arena-account-lockup">
        <div className="arena-lightning-mark"><Zap size={22} fill="currentColor"/></div>
        <div className="arena-account-meta">
          <div className="arena-account-line"><span className="arena-demo-badge">DEMO</span><span>micro · paper account</span></div>
          <button className="arena-balance-button" onClick={()=>setTab("Performance")} aria-label="Open account performance">
            <b>{fmt(me?.balance??50)} USD</b><ChevronDown size={15}/>
          </button>
        </div>
      </div>
      <div className="arena-account-actions">
        <button className="arena-challenge-button" onClick={()=>setTab("Arena")}>Challenge</button>
        <button className="arena-menu-button" onClick={()=>setMenuOpen(v=>!v)} aria-label={menuOpen?"Close menu":"Open menu"}>{menuOpen?<X size={25}/>:<Menu size={27}/>}</button>
      </div>
    </header>
    <div className="arena-instrument-bar">
      <div className="instrument-picker-wrap arena-instrument-picker">
        <button type="button" className="arena-instrument-trigger" onClick={()=>setInstrumentPickerOpen(v=>!v)} aria-expanded={instrumentPickerOpen} aria-label="Search instruments">
          <span className="arena-pair-mark"><span>Au</span><i>US</i></span>
          <b>{selectedInstrument.symbol}</b><ChevronDown size={18}/>
        </button>
        {instrumentPickerOpen&&<div className="instrument-popover arena-instrument-popover">
          <div className="instrument-search"><Search size={16}/><input autoFocus value={instrumentQuery} onChange={e=>setInstrumentQuery(e.target.value)} placeholder="Search Forex, indices, gold..." aria-label="Search instruments"/><button type="button" onClick={()=>{setInstrumentPickerOpen(false);setInstrumentQuery("");}} aria-label="Close instrument search"><X size={14}/></button></div>
          <div className="instrument-results">
            {(["Metals","Forex","Indices"] as InstrumentGroup[]).map(group=>{const items=filteredInstruments.filter(item=>item.group===group);return items.length>0?<div className="instrument-group" key={group}><div className="instrument-group-title">{group}</div>{items.map(item=><button type="button" key={item.symbol} className={cls("instrument-row",instrumentSymbol===item.symbol&&"selected")} onClick={()=>{setInstrumentSymbol(item.symbol);setInstrumentPickerOpen(false);setInstrumentQuery("");setChartInfoTab("Chart");if(item.symbol!=="XAUUSD"){setChartMode("tradingview");setTradePopupOpen(false);}}}><span className="instrument-row-symbol">{item.symbol}</span><span className="instrument-row-details"><b>{item.name}</b><small>{item.description}</small></span>{instrumentSymbol===item.symbol&&<Check size={15}/>}</button>)}</div>:null;})}
            {filteredInstruments.length===0&&<div className="instrument-no-results">No instruments match “{instrumentQuery}”.</div>}
          </div>
          <div className="instrument-popover-foot">Chart pricing by TradingView · Supabase paper orders currently support XAUUSD only</div>
        </div>}
      </div>
      <div className={cls("arena-floating-pnl",floating>=0?"positive":"negative")}>{floating>=0?"+":""}{fmt(floating)}</div>
      <button className="arena-instrument-action" onClick={()=>setTab("Positions")} aria-label="Open positions"><Briefcase size={23}/>{active.length>0&&<i>{active.filter(t=>t.status==="open").length}</i>}</button>
      <button className="arena-instrument-action" onClick={()=>setTab("Settings")} aria-label="Settings"><Settings size={24}/></button>
    </div>
    <div className="arena-chart-tabs" role="tablist" aria-label="Market view">
      <button type="button" className={chartInfoTab==="Chart"?"active":""} onClick={()=>setChartInfoTab("Chart")} role="tab" aria-selected={chartInfoTab==="Chart"}><BarChart3 size={18}/>Chart</button>
      <button type="button" className={chartInfoTab==="Info"?"active":""} onClick={()=>setChartInfoTab("Info")} role="tab" aria-selected={chartInfoTab==="Info"}><Info size={17}/>Info</button>
    </div>
  </>:<header className="topbar"><div className="brand-lockup"><div className="brand-mark small"><Trophy size={18}/></div><div><div className="brand-name">ZUPERIOR <span>ARENA</span></div><div className="brand-caption">XAUUSD PAPER TERMINAL</div></div></div><div className="topbar-right"><div className={cls("market-chip",state.quote&&!state.quote.is_stale?"live":"stale")}><i/>{state.quote&&!state.quote.is_stale?"XAU EXECUTION LIVE":"XAU FEED DELAYED"}</div><button className="icon-btn" onClick={()=>setTab("Settings")} aria-label="Settings"><Settings size={17}/></button><button className="icon-btn theme-btn" onClick={()=>setTheme(theme==="dark"?"light":"dark")} aria-label="Toggle theme">{theme==="dark"?<Sun size={17}/>:<Moon size={17}/>}</button><button className="profile-chip" onClick={logout}><span className="avatar">{isAdmin?"A":me?.display_name.slice(0,1)||"T"}</span><span>{isAdmin?"Admin":me?.display_name||"Trader"}</span><LogOut size={13}/></button></div></header>}
    {tab==="Trade"&&menuOpen&&<div className="arena-menu-backdrop" onClick={e=>{if(e.target===e.currentTarget)setMenuOpen(false);}}>
      <nav className="arena-menu-drawer" aria-label="Arena menu">
        <div className="arena-menu-heading"><div className="arena-lightning-mark"><Zap size={18} fill="currentColor"/></div><div><b>ZUPERIOR ARENA</b><small>PRIVATE PAPER TERMINAL</small></div><button onClick={()=>setMenuOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
        {nav.map(n=><button key={n.name} className={cls("arena-menu-link",tab===n.name&&"selected")} onClick={()=>{setMenuOpen(false);setTab(n.name);}}>{n.icon}<span>{n.label}</span><ChevronDown size={14}/></button>)}
        <button className="arena-menu-link" onClick={()=>{setMenuOpen(false);setTab("Settings");}}><Settings size={18}/><span>Settings</span><ChevronDown size={14}/></button>
        <div className="arena-menu-bottom"><span>{isAdmin?"Administrator":me?.display_name||"Trader"}</span><button onClick={logout}><LogOut size={16}/> Sign out</button></div>
      </nav>
    </div>}
    <div className={cls("workspace",tab==="Trade"&&"trade-workspace")}>
      <aside className="sidebar"><div className="side-label">WORKSPACE</div>{nav.map(n=><button key={n.name} onClick={()=>setTab(n.name)} className={cls("side-link",tab===n.name&&"selected")}>{n.icon}<span>{n.label}</span>{n.name==="Positions"&&active.length>0&&<b>{active.length}</b>}</button>)}<button className={cls("side-link",tab==="Settings"&&"selected")} onClick={()=>setTab("Settings")}><Settings size={18}/><span>Settings</span></button><div className="sidebar-bottom"><div className="challenge-badge"><span className="pulse-dot"/><div><b>{state.competition.status==="draft"?"WAITING TO START":state.competition.status==="completed"?"ROUND COMPLETED":state.competition.is_paused?"PAUSED":"CHALLENGE LIVE"}</b><small>{state.competition.status==="running"?clock:"48-hour private round"}</small></div></div><div className="sidebar-footer">PRIVATE PAPER ENVIRONMENT<br/>© ZUPERIOR ARENA</div></div></aside>
      <section className="main-content">
        {(error||notice)&&<div className={cls("alert",error?"error":"success")}>{error?<X size={16}/>:<Check size={16}/>}<span>{error||notice}</span><button onClick={()=>{setError("");setNotice("");}}><X size={15}/></button></div>}

        {tab==="Trade"&&<div className="trade-screen">
          {chartInfoTab==="Chart"?<>
            {isGoldTradeable&&state.quote?.is_stale&&<div className="arena-feed-warning"><Clock3 size={13}/> Gold price delayed · paper orders are paused until a fresh quote returns</div>}
            <div className={cls("arena-chart-stage",chartFullscreen&&"chart-fullscreen")}>
              <div className="chart-canvas arena-chart-canvas">
                {chartMode==="tradingview"?<iframe className="tv-frame" title={"TradingView "+selectedInstrument.symbol+" chart"} src={"https://www.tradingview.com/widgetembed/?symbol="+encodeURIComponent(selectedInstrument.tvSymbol)+"&interval="+({"1m":"1","5m":"5","15m":"15","1h":"60","4h":"240"} as Record<string,string>)[timeframe]+"&hidesidetoolbar=0&symboledit=0&saveimage=0&toolbarbg=05070c&studies=[]&theme=dark&style=1&timezone=Asia%2FKolkata&withdateranges=1&hideideas=1&locale=en"} loading="lazy" allowFullScreen/>:<CandleChart candles={candles} quote={isGoldTradeable?state.quote:null}/>}
                {isGoldTradeable?<ChartPositionOverlay trades={active} quote={state.quote} onClose={id=>void doAction({action:"close_trade",trade_id:id},"Position closed.")} busy={busy}/>:<div className="chart-view-note"><ChartCandlestick size={14}/><span>{selectedInstrument.symbol} · TradingView chart preview · paper execution unavailable for this instrument</span></div>}
              </div>
            </div>
          </>:<div className="arena-info-screen">
            <div className="arena-info-title"><span className="terminal-kicker">MARKET INFORMATION</span><b>{selectedInstrument.symbol}</b><small>{selectedInstrument.name}</small></div>
            <div className="arena-info-grid">
              <div><small>MARKET TYPE</small><b>{selectedInstrument.group}</b></div>
              <div><small>TRADINGVIEW SYMBOL</small><b>{selectedInstrument.tvSymbol}</b></div>
              <div><small>QUOTE SOURCE</small><b>{isGoldTradeable?(state.quote?.source||"Unavailable"):"TradingView chart feed"}</b></div>
              <div><small>PRICE STATUS</small><b>{isGoldTradeable?(state.quote&&!state.quote.is_stale?"Fresh quote":"Delayed quote"):"Chart preview"}</b></div>
              <div><small>SELL / BID</small><b>{isGoldTradeable&&state.quote?fmt(state.quote.bid,2):"—"}</b></div>
              <div><small>BUY / ASK</small><b>{isGoldTradeable&&state.quote?fmt(state.quote.ask,2):"—"}</b></div>
              <div><small>FLOATING P&L</small><b className={floating>=0?"positive":"negative"}>{cash(floating)}</b></div>
              <div><small>OPEN POSITIONS</small><b>{active.filter(t=>t.status==="open").length}</b></div>
              <div><small>ACCOUNT</small><b>{cash(me?.balance??50)}</b></div>
              <div><small>RISK STATUS</small><b>{risk?.can_trade?"Protected":"Orders locked"}</b></div>
            </div>
            {!isGoldTradeable&&<div className="arena-chart-only-note">Forex and index instruments are available as TradingView charts. The existing Supabase order engine remains configured for XAUUSD.</div>}
            <button type="button" className="arena-info-back" onClick={()=>setChartInfoTab("Chart")}>Back to chart</button>
          </div>}
          <div className="arena-trade-dock">
            <div className="arena-quote-buttons">
              <button type="button" className="arena-quote-card arena-sell-card" disabled={!quickTradeAvailable} onClick={()=>{setSelectedOrderSide("SELL");setTradePopupOpen(true);}}>
                <span>Sell</span><b>{isGoldTradeable&&state.quote?fmt(state.quote.bid,2):"—"}</b>
              </button>
              <button type="button" className="arena-quote-card arena-buy-card" disabled={!quickTradeAvailable} onClick={()=>{setSelectedOrderSide("BUY");setTradePopupOpen(true);}}>
                <span>Buy</span><b>{isGoldTradeable&&state.quote?fmt(state.quote.ask,2):"—"}</b>
              </button>
              <span className="arena-open-count" title="Your open and pending paper orders">{active.length}</span>
            </div>
            {!quickTradeAvailable&&<div className="arena-trade-state">{!isGoldTradeable?"Chart preview only · Select XAUUSD for paper orders":isAdmin?"Administrator accounts cannot place participant orders":!running?"Paper trading unlocks when the challenge is started":risk?.blocked_reasons?.[0]||"Paper orders are currently locked"}</div>}
            <div className="arena-legal-footer"><span>Company</span><i/><span>Terms and Conditions</span><i/><span>Privacy Policy</span></div>
          </div>
        </div>}

        {tab==="Trade"&&tradePopupOpen&&<div className="trade-modal-backdrop" onClick={e=>{if(e.target===e.currentTarget)setTradePopupOpen(false);}}>
          <section className="trade-ticket" role="dialog" aria-modal="true" aria-labelledby="trade-ticket-title">
            <div className="trade-ticket-header"><div><span className="terminal-kicker">PAPER ORDER</span><h2 id="trade-ticket-title">{isGoldTradeable?("New "+selectedOrderSide+" XAUUSD order"):"Instrument preview"}</h2><p>{isGoldTradeable?"Orders are checked against your Supabase risk profile.":"This market is available as a TradingView chart only."}</p></div><button type="button" className="ticket-close" onClick={()=>setTradePopupOpen(false)} aria-label="Close order ticket"><X size={18}/></button></div>
            {isGoldTradeable?<div className="ticket-body">
              <div className="ticket-quote-row"><div><small>SELL / BID</small><b>{state.quote?fmt(state.quote.bid):"—"}</b></div><div className="ticket-market-name"><b>XAUUSD</b><span>Gold / US Dollar</span></div><div><small>BUY / ASK</small><b>{state.quote?fmt(state.quote.ask):"—"}</b></div></div>
              <div className="ticket-order-types"><button type="button" className={orderType==="MARKET"?"active":""} onClick={()=>setOrderType("MARKET")}>Market</button><button type="button" className={orderType==="LIMIT"?"active":""} onClick={()=>setOrderType("LIMIT")}>Limit</button><button type="button" className={orderType==="STOP"?"active":""} onClick={()=>setOrderType("STOP")}>Stop</button></div>
              <div className="ticket-fields">
                <label>VOLUME (LOTS)<div className="volume-control"><button type="button" aria-label="Decrease lot size" onClick={()=>setLots(v=>String(Math.max(.01,Number(v)-.01).toFixed(2)))}>−</button><input aria-label="Volume in lots" type="number" inputMode="decimal" min=".01" max="5" step=".01" value={lots} onChange={e=>setLots(e.target.value)}/><button type="button" aria-label="Increase lot size" onClick={()=>setLots(v=>String(Math.min(5,Number(v)+.01).toFixed(2)))}>+</button></div></label>
                {orderType!=="MARKET"&&<label>TRIGGER PRICE<input type="number" inputMode="decimal" step=".01" value={trigger} onChange={e=>setTrigger(e.target.value)} placeholder="Order price"/></label>}
                <label>STOP LOSS <small>{risk?.profile.require_stop_loss?"REQUIRED":"OPTIONAL"}</small><input type="number" inputMode="decimal" step=".01" value={sl} onChange={e=>setSl(e.target.value)} placeholder="Set protective stop"/></label>
                <label>TAKE PROFIT <small>OPTIONAL</small><input type="number" inputMode="decimal" step=".01" value={tp} onChange={e=>setTp(e.target.value)} placeholder="Optional target"/></label>
              </div>
              <div className="ticket-estimates"><div><small>EST. MARGIN</small><b>{state.quote?cash(state.quote.mid*100*Number(lots||0)/state.competition.leverage):"—"}</b></div><div><small>CONTRACT SIZE</small><b>100 oz / lot</b></div><div><small>LEVERAGE</small><b>1:{state.competition.leverage}</b></div></div>
              <div className="pretrade-risk-panel ticket-risk-panel">
                <div className="pretrade-risk-heading"><Shield size={14}/><b>RISK CHECK</b><span>{risk?.can_trade?"ACTIVE":"LOCKED"}</span></div>
                <div className="pretrade-risk-grid"><div><small>SELL RISK</small><b>{riskPreview("SELL").plannedRisk==null?"Set valid SL":cash(riskPreview("SELL").plannedRisk)}</b></div><div><small>BUY RISK</small><b>{riskPreview("BUY").plannedRisk==null?"Set valid SL":cash(riskPreview("BUY").plannedRisk)}</b></div><div><small>MAX / TRADE</small><b>{cash((me?.equity||0)*(risk?.profile.max_risk_per_trade_pct||0)/100)}</b></div><div><small>PROJECTED MARGIN</small><b>{Number.isFinite(riskPreview("BUY").projectedMarginPct)?fmt(riskPreview("BUY").projectedMarginPct,1)+"%":"—"}</b></div></div>
                {risk?.blocked_reasons?.length?<div className="pretrade-risk-warning">{risk.blocked_reasons.join(" · ")}</div>:(!riskPreview("BUY").validStop||!riskPreview("SELL").validStop)&&risk?.profile.require_stop_loss?<div className="pretrade-risk-warning">Set a valid Stop Loss within the {fmt(risk.profile.max_risk_per_trade_pct,1)}% per-trade risk limit.</div>:<div className="pretrade-risk-ok">Server-side risk checks run again before every order.</div>}
              </div>
              <div className="buy-sell-row ticket-actions"><button className={cls("trade-action","sell-action",selectedOrderSide==="SELL"&&"selected-order-side")} disabled={!canPlace("SELL")} onClick={()=>placeOrder("SELL")}><span>SELL</span><b>{state.quote?fmt(state.quote.bid):"—"}</b><small>{orderType==="MARKET"?"SELL XAUUSD":"PLACE SELL "+orderType}</small></button><button className={cls("trade-action","buy-action",selectedOrderSide==="BUY"&&"selected-order-side")} disabled={!canPlace("BUY")} onClick={()=>placeOrder("BUY")}><span>BUY</span><b>{state.quote?fmt(state.quote.ask):"—"}</b><small>{orderType==="MARKET"?"BUY XAUUSD":"PLACE BUY "+orderType}</small></button></div>
              {!running&&<div className="trading-state-note">{state.competition.status==="draft"?"Trading unlocks when the administrator starts the 48-hour challenge.":state.competition.is_paused?"Trading is paused by the administrator.":"This competition round has finished."}</div>}
              <div className="trade-disclaimer">Virtual funds only · No real broker or deposits · Prices may be delayed</div>
            </div>:<div className="instrument-locked-state"><div className="locked-icon"><ChartCandlestick size={22}/></div><h3>{selectedInstrument.symbol} chart is ready</h3><p>Search and view Forex and index charts here. The existing Supabase competition validates prices, lot size, margin and risk for <b>XAUUSD</b> only, so orders for {selectedInstrument.symbol} are not enabled yet.</p><button type="button" className="btn btn-primary btn-wide" onClick={()=>{setInstrumentSymbol("XAUUSD");setChartMode("tradingview");setTradePopupOpen(false);}}>Switch to XAUUSD</button></div>}
          </section>
        </div>}

        {tab==="Performance"&&<div className="page-stack"><div className="page-title-row"><div><div className="breadcrumb">ACCOUNT <span>/</span> PERFORMANCE</div><h1>Performance</h1><p>Trading statistics and your progress in this round.</p></div><span className="period-pill">CURRENT ROUND</span></div><div className="metrics-grid performance-metrics"><Metric label="ACCOUNT EQUITY" value={cash(me?.equity??50)} detail={"Balance "+cash(me?.balance??50)} icon={<Wallet size={17}/>}/><Metric label="NET REALIZED P&L" value={cash(realized)} detail={closed.length+" closed trades"} positive={realized>=0} icon={<Activity size={17}/>}/><Metric label="RETURN" value={((me?.return_pct??0)>=0?"+":"")+fmt(me?.return_pct??0)+"%"} detail={"Max drawdown "+fmt(me?.drawdown_pct??0)+"%"} positive={(me?.return_pct??0)>=0} icon={<TrendingUp size={17}/>}/><Metric label="WIN RATE" value={fmt(winRate,1)+"%"} detail={wins+" wins · "+losses+" losses"} positive={winRate>=50} icon={<BarChart3 size={17}/>}/><Metric label="TOTAL TRADES" value={String(closed.length)} detail={active.filter(t=>t.status==="open").length+" currently open"} icon={<ChartCandlestick size={17}/>}/><Metric label="USED MARGIN" value={cash(me?.margin_used??0)} detail={"Leverage 1:"+state.competition.leverage} icon={<Wallet size={17}/>}/><Metric label="PROFIT FACTOR" value={profitFactor==null?"—":fmt(profitFactor,2)} detail="Gross profit ÷ gross loss" positive={profitFactor==null?undefined:profitFactor>=1} icon={<TrendingUp size={17}/>}/><Metric label="EXPECTANCY / TRADE" value={expectancy==null?"—":cash(expectancy)} detail="Average realized P&L per closed trade" positive={expectancy==null?undefined:expectancy>=0} icon={<Activity size={17}/>}/><Metric label="AVERAGE WIN" value={averageWin==null?"—":cash(averageWin)} detail={wins+" winning trades"} positive={true} icon={<ArrowUpRight size={17}/>}/><Metric label="AVERAGE LOSS" value={averageLoss==null?"—":cash(-averageLoss)} detail={losses+" losing trades"} positive={false} icon={<ArrowDownRight size={17}/>}/></div><div className="surface performance-panel"><div className="panel-heading"><div><h2>Equity curve</h2><p>Starting balance $50 · Based on closed paper trades</p></div><span className="count-pill">USD</span></div><EquityCurve trades={state.myTrades}/></div><div className="surface performance-panel"><div className="panel-heading"><div><h2>Competition leaderboard</h2><p>Ranked by return percentage; drawdown breaks ties</p></div><span className="count-pill">1V1</span></div><div className="leader-list">{leaderboard.map((p,i)=><div className={cls("leader-row",p.id===me?.id&&"my-row")} key={p.id}><div className="rank">{i===0?<Crown size={16}/>:<span>02</span>}</div><div className="leader-avatar">{p.display_name[0]}</div><div className="leader-id"><b>{p.display_name} {p.id===me?.id&&<small>YOU</small>}</b><span>Equity {cash(p.equity)} · DD {fmt(p.drawdown_pct)}%</span></div><div className="leader-pnl"><b className={p.return_pct>=0?"positive":"negative"}>{p.return_pct>=0?"+":""}{fmt(p.return_pct)}%</b><span>{cash(p.equity)}</span></div></div>)}</div></div></div>}

        {tab==="Positions"&&<div className="page-stack"><div className="page-title-row"><div><div className="breadcrumb">ACCOUNT <span>/</span> POSITIONS</div><h1>Positions</h1><p>Open positions and pending orders · only visible to you.</p></div><span className="count-pill">{active.length} ACTIVE</span></div><div className="surface table-surface"><TradeTable trades={active} quote={state.quote} onClose={id=>void doAction({action:"close_trade",trade_id:id},"Position closed.")} onCancel={id=>void doAction({action:"cancel_order",trade_id:id},"Pending order cancelled.")} onModify={modifyTrade} busy={busy}/></div></div>}
        {tab==="History"&&<div className="page-stack"><div className="page-title-row"><div><div className="breadcrumb">ACCOUNT <span>/</span> HISTORY</div><h1>Trade history</h1><p>Private list of your completed and active paper orders.</p></div><select className="filter-select" value={filter} onChange={e=>setFilter(e.target.value as any)}><option value="all">All trades</option><option value="open">Open</option><option value="pending">Pending</option><option value="closed">Closed</option></select></div><div className="surface table-surface"><TradeTable trades={filtered} quote={state.quote} onClose={id=>void doAction({action:"close_trade",trade_id:id},"Position closed.")} onCancel={id=>void doAction({action:"cancel_order",trade_id:id},"Pending order cancelled.")} onModify={modifyTrade} busy={busy}/><div className="history-footer">Closed trades: {closed.length} · Realized P&L: {cash(realized)}</div></div></div>}
        {tab==="Risk"&&<div className="page-stack risk-page">
          <div className="page-title-row"><div><div className="breadcrumb">ACCOUNT <span>/</span> RISK MANAGEMENT</div><h1>Risk control centre</h1><p>Server-enforced safeguards for your virtual account.</p></div><span className={cls("state-pill",risk?.can_trade?"running":"completed")}>{risk?.can_trade?"PROTECTED":"ORDERS LOCKED"}</span></div>
          {risk && risk.blocked_reasons.length>0&&<div className="alert warning"><Shield size={15}/><div><b>Trading lock active</b><span>{risk.blocked_reasons.join(" · ")}</span></div></div>}
          <div className="metrics-grid performance-metrics">
            <Metric label="DAILY P&L" value={cash(risk?.metrics.daily_pnl)} detail={"Daily loss limit "+cash(risk?.metrics.daily_loss_limit)} positive={(risk?.metrics.daily_pnl||0)>=0} icon={<Activity size={17}/>}/>
            <Metric label="ACCOUNT P&L" value={cash(risk?.metrics.total_pnl)} detail={"Max loss "+cash(risk?.metrics.total_loss_limit)} positive={(risk?.metrics.total_pnl||0)>=0} icon={<TrendingUp size={17}/>}/>
            <Metric label="MARGIN UTILIZATION" value={fmt(risk?.metrics.margin_pct||0,1)+"%"} detail={"Limit "+fmt(risk?.profile.max_margin_pct||0,1)+"%"} positive={(risk?.metrics.margin_pct||0)<(risk?.profile.max_margin_pct||0)} icon={<Wallet size={17}/>}/>
            <Metric label="ACTIVE EXPOSURE" value={fmt(risk?.metrics.total_open_lots||0,3)+" lots"} detail={(risk?.metrics.open_positions||0)+" positions · "+(risk?.metrics.pending_orders||0)+" pending"} icon={<ChartCandlestick size={17}/>}/>
          </div>
          <div className="surface risk-rules-card">
            <div className="panel-heading"><div><h2>Your risk profile</h2><p>Defaults are enforced on the server for every new order.</p></div><Shield size={18} className="gold-text"/></div>
            <div className="risk-rule-list">
              <div><span>Maximum risk per trade</span><b>{fmt(risk?.profile.max_risk_per_trade_pct||0,1)}% of equity</b></div>
              <div><span>Daily loss limit</span><b>{fmt(risk?.profile.max_daily_loss_pct||0,1)}% of starting balance</b></div>
              <div><span>Maximum total loss</span><b>{fmt(risk?.profile.max_total_drawdown_pct||0,1)}% of starting balance</b></div>
              <div><span>Maximum active positions / orders</span><b>{risk?.profile.max_open_positions||0}</b></div>
              <div><span>Maximum total active volume</span><b>{fmt(risk?.profile.max_total_lots||0,3)} lots</b></div>
              <div><span>Maximum margin utilization</span><b>{fmt(risk?.profile.max_margin_pct||0,1)}%</b></div>
              <div><span>Stop Loss protection</span><b>{risk?.profile.require_stop_loss?"Required on every order":"Optional"}</b></div>
              <div><span>Daily reset timezone</span><b>{risk?.day_reset_timezone||"UTC"}</b></div>
            </div>
          </div>
          <div className="surface risk-rules-card">
            <div className="panel-heading"><div><h2>How order protection works</h2><p>Risk checks run on the backend, not just in this interface.</p></div></div>
            <div className="risk-guidance">
              <p><b>Before entry:</b> planned loss at Stop Loss is calculated from the XAUUSD contract size and lot volume.</p>
              <p><b>At submission:</b> the server checks per-trade risk, daily loss, total loss, active order count, total lots and projected margin.</p>
              <p><b>When a limit is reached:</b> new orders are blocked and the event is written to the private risk audit log. Existing positions are not automatically liquidated.</p>
              <p><b>Daily accounting:</b> realized P&L closed since 00:00 UTC plus current floating P&L is used for the daily loss check.</p>
            </div>
          </div>
          <div className="surface risk-rules-card">
            <div className="panel-heading"><div><h2>Recent risk events</h2><p>Private audit trail for blocked orders and risk checks.</p></div><span className="count-pill">{risk?.recent_events?.length||0} EVENTS</span></div>
            {!risk?.recent_events?.length?<div className="table-empty"><Shield size={23}/><b>No risk events</b><span>Rejected orders and risk locks will appear here.</span></div>:<div className="risk-event-list">{risk.recent_events.map(event=><div className="risk-event-row" key={event.id}><span className="risk-event-dot"/><div><b>{event.message}</b><small>{event.event_type.replaceAll("_"," ")} · {stamp(event.created_at)}</small></div></div>)}</div>}
          </div>
        </div>}
        {tab==="Journal"&&<div className="page-stack journal-page">
          <div className="page-title-row"><div><div className="breadcrumb">PRIVATE WORKSPACE <span>/</span> JOURNAL</div><h1>Trading journal</h1><p>Review your decisions, record your setups and learn from every trade.</p></div><span className="period-pill">{journalEntries.length} ENTRIES</span></div>
          <div className="journal-grid">
            <form className="surface journal-form" onSubmit={saveJournal}>
              <div className="panel-heading"><div><h2>{journalEditingId?"Edit journal entry":"New journal entry"}</h2><p>Only you can view these notes.</p></div><BookOpen size={18} className="gold-text"/></div>
              <div className="journal-fields">
                <label className="journal-span-2">TRADE TITLE<input required maxLength={120} value={journalDraft.title} onChange={e=>setJournalDraft(v=>({...v,title:e.target.value}))} placeholder="e.g. London sweep and displacement"/></label>
                <label>MARKET<input value={journalDraft.market} onChange={e=>setJournalDraft(v=>({...v,market:e.target.value}))} placeholder="XAUUSD"/></label>
                <label>DATE & TIME<input type="datetime-local" value={journalDraft.trade_date} onChange={e=>setJournalDraft(v=>({...v,trade_date:e.target.value}))}/></label>
                <label>DIRECTION<select value={journalDraft.direction} onChange={e=>setJournalDraft(v=>({...v,direction:e.target.value as JournalDraft["direction"]}))}><option value="BUY">Buy</option><option value="SELL">Sell</option><option value="NO_TRADE">No trade</option></select></label>
                <label>TIMEFRAME<select value={journalDraft.timeframe} onChange={e=>setJournalDraft(v=>({...v,timeframe:e.target.value}))}>{["1m","5m","15m","30m","1h","4h","1d"].map(t=><option key={t}>{t}</option>)}</select></label>
                <label>STRATEGY<input value={journalDraft.strategy} onChange={e=>setJournalDraft(v=>({...v,strategy:e.target.value}))} placeholder="SMC / Breakout / Trend"/></label>
                <label>SETUP<input value={journalDraft.setup} onChange={e=>setJournalDraft(v=>({...v,setup:e.target.value}))} placeholder="Liquidity sweep / FVG"/></label>
                <label>ENTRY PRICE<input type="number" step="0.01" value={journalDraft.entry_price} onChange={e=>setJournalDraft(v=>({...v,entry_price:e.target.value}))} placeholder="Optional"/></label>
                <label>EXIT PRICE<input type="number" step="0.01" value={journalDraft.exit_price} onChange={e=>setJournalDraft(v=>({...v,exit_price:e.target.value}))} placeholder="Optional"/></label>
                <label>STOP LOSS<input type="number" step="0.01" value={journalDraft.stop_loss} onChange={e=>setJournalDraft(v=>({...v,stop_loss:e.target.value}))} placeholder="Optional"/></label>
                <label>TAKE PROFIT<input type="number" step="0.01" value={journalDraft.take_profit} onChange={e=>setJournalDraft(v=>({...v,take_profit:e.target.value}))} placeholder="Optional"/></label>
                <label>OUTCOME<select value={journalDraft.outcome} onChange={e=>setJournalDraft(v=>({...v,outcome:e.target.value as JournalDraft["outcome"]}))}><option value="NO_TRADE">No trade / Review</option><option value="WIN">Win</option><option value="LOSS">Loss</option><option value="BREAKEVEN">Breakeven</option></select></label>
                <label>EMOTIONAL STATE<input value={journalDraft.emotion} onChange={e=>setJournalDraft(v=>({...v,emotion:e.target.value}))} placeholder="Calm / FOMO / Hesitant"/></label>
                <label>DISCIPLINE SCORE<select value={journalDraft.discipline_score} onChange={e=>setJournalDraft(v=>({...v,discipline_score:e.target.value}))}><option value="">Not rated</option><option value="1">1 — Poor</option><option value="2">2 — Weak</option><option value="3">3 — Average</option><option value="4">4 — Good</option><option value="5">5 — Excellent</option></select></label>
                <label className="journal-span-2">LINK A PAPER TRADE<select value={journalDraft.paper_trade_id} onChange={e=>setJournalDraft(v=>({...v,paper_trade_id:e.target.value}))}><option value="">No linked trade</option>{state.myTrades.map(t=><option key={t.id} value={t.id}>{t.side} · {fmt(t.lots,2)} lots · {stamp(t.opened_at||t.created_at)} · {t.status}</option>)}</select></label>
                <label className="journal-span-2">MISTAKES / TAGS<input value={journalDraft.mistakes} onChange={e=>setJournalDraft(v=>({...v,mistakes:e.target.value}))} placeholder="e.g. early entry, moved SL, FOMO (comma separated)"/></label>
                <label className="journal-span-2">CHART IMAGE URL<input type="url" value={journalDraft.chart_image_url} onChange={e=>setJournalDraft(v=>({...v,chart_image_url:e.target.value}))} placeholder="Optional https:// image link"/></label>
                <label className="journal-span-2">TRADE NOTES / LESSONS<textarea rows={5} value={journalDraft.notes} onChange={e=>setJournalDraft(v=>({...v,notes:e.target.value}))} placeholder="What did you see? Why did you enter or skip? What will you repeat or improve?"/></label>
              </div>
              <div className="journal-form-actions"><button className="btn btn-primary" type="submit" disabled={journalSaving||!journalDraft.title.trim()}>{journalSaving?<RefreshCw className="spin" size={15}/>:<Save size={15}/>} {journalEditingId?"Update entry":"Save journal entry"}</button>{journalEditingId&&<button className="btn btn-quiet" type="button" onClick={()=>{setJournalDraft(newJournalDraft());setJournalEditingId(null);}}>Cancel edit</button>}</div>
            </form>
            <section className="surface journal-list">
              <div className="panel-heading"><div><h2>My journal</h2><p>Private notes linked to your participant account.</p></div><button className="chart-icon-btn" onClick={()=>void refreshJournal()} aria-label="Refresh journal"><RefreshCw size={15}/></button></div>
              {journalLoading?<div className="table-empty"><RefreshCw className="spin" size={24}/><b>Loading journal</b><span>Syncing your private notes.</span></div>:journalEntries.length===0?<div className="table-empty"><BookOpen size={25}/><b>Your journal starts here</b><span>Save your first trade review on the left.</span></div>:<div className="journal-cards">{journalEntries.map(entry=><article className="journal-entry" key={entry.id}>
                <div className="journal-entry-head"><div><span className={cls("journal-direction",entry.direction.toLowerCase())}>{entry.direction.replace("_"," ")}</span><h3>{entry.title}</h3><small>{stamp(entry.trade_date)} · {entry.market} · {entry.timeframe}</small></div><div className="journal-entry-actions"><button onClick={()=>editJournal(entry)} aria-label="Edit journal entry"><PencilLine size={14}/></button><button onClick={()=>void deleteJournal(entry.id)} aria-label="Delete journal entry"><Trash2 size={14}/></button></div></div>
                <div className="journal-tags">{entry.strategy&&<span>{entry.strategy}</span>}{entry.setup&&<span>{entry.setup}</span>}<span className={"outcome-"+entry.outcome.toLowerCase()}>{entry.outcome.replace("_"," ")}</span>{entry.discipline_score!=null&&<span>Discipline {entry.discipline_score}/5</span>}</div>
                {(entry.entry_price!=null||entry.exit_price!=null||entry.stop_loss!=null||entry.take_profit!=null)&&<div className="journal-prices">{entry.entry_price!=null&&<span>Entry <b>{fmt(entry.entry_price)}</b></span>}{entry.exit_price!=null&&<span>Exit <b>{fmt(entry.exit_price)}</b></span>}{entry.stop_loss!=null&&<span>SL <b>{fmt(entry.stop_loss)}</b></span>}{entry.take_profit!=null&&<span>TP <b>{fmt(entry.take_profit)}</b></span>}</div>}
                {entry.emotion&&<div className="journal-emotion">Mindset: {entry.emotion}</div>}{entry.mistakes?.length>0&&<div className="journal-mistakes">Tags: {entry.mistakes.join(" · ")}</div>}{entry.notes&&<p className="journal-notes">{entry.notes}</p>}
                {entry.chart_image_url&&<a className="journal-image-link" href={entry.chart_image_url} target="_blank" rel="noreferrer"><ImagePlus size={14}/> Open chart attachment</a>}
              </article>)}</div>}
            </section>
          </div>
        </div>}
        {tab==="Arena"&&<div className="page-stack"><div className="page-title-row"><div><div className="breadcrumb">ZUPERIOR <span>/</span> ARENA</div><h1>Competition</h1><p>Private two-player XAUUSD paper-trading challenge.</p></div><span className={cls("state-pill",state.competition.status)}>{state.competition.status==="running"?(state.competition.is_paused?"PAUSED":"LIVE"):state.competition.status.toUpperCase()}</span></div><div className="competition-layout"><div className="surface competition-card"><div className="competition-stats"><div><small>STARTING CAPITAL</small><b>$50.00</b></div><div><small>DURATION</small><b>48 HOURS</b></div><div><small>TRADERS</small><b>02</b></div><div><small>RANKING</small><b>RETURN %</b></div></div><div className="competition-note"><Shield size={18}/><div><b>Private trading records</b><p>Each participant sees their own orders and trade history. Both participants can see the shared leaderboard and equity performance.</p></div></div><div className="leader-list">{leaderboard.map((p,i)=><div className="leader-row" key={p.id}><div className="rank">{i+1}</div><div className="leader-avatar">{p.display_name[0]}</div><div className="leader-id"><b>{p.display_name}</b><span>Maximum drawdown {fmt(p.drawdown_pct)}%</span></div><div className="leader-pnl"><b className={p.return_pct>=0?"positive":"negative"}>{p.return_pct>=0?"+":""}{fmt(p.return_pct)}%</b><span>Equity {cash(p.equity)}</span></div></div>)}</div></div>{isAdmin&&<div className="surface admin-card"><div className="panel-heading"><div><h2>Admin controls</h2><p>Only your administrator invite can manage the round.</p></div><Shield size={17} className="gold-text"/></div><div className="admin-actions">{state.competition.status==="draft"&&<button className="btn btn-primary btn-wide" onClick={()=>adminAction("start")} disabled={busy}><Play size={16}/> Start 48-hour challenge</button>}{state.competition.status==="running"&&!state.competition.is_paused&&<button className="btn btn-secondary btn-wide" onClick={()=>adminAction("pause")} disabled={busy}><Pause size={16}/> Pause challenge</button>}{state.competition.status==="running"&&state.competition.is_paused&&<button className="btn btn-primary btn-wide" onClick={()=>adminAction("resume")} disabled={busy}><Play size={16}/> Resume challenge</button>}{state.competition.status==="running"&&<button className="btn btn-danger btn-wide" onClick={()=>adminAction("end")} disabled={busy}><X size={16}/> End challenge</button>}<button className="btn btn-quiet btn-wide" onClick={()=>adminAction("reset")} disabled={busy}><RotateCcw size={16}/> Reset / new round</button></div><div className="admin-warning">Starting begins the official 48-hour clock. Reset archives trade rows and restores both balances to $50.</div></div>}</div></div>}
        {tab==="Settings"&&<div className="page-stack"><div className="page-title-row"><div><div className="breadcrumb">ZUPERIOR <span>/</span> SETTINGS</div><h1>Settings</h1><p>Appearance, account and platform preferences.</p></div></div><div className="surface settings-card"><div className="panel-heading"><div><h2>Appearance</h2><p>Choose your terminal theme.</p></div></div><div className="theme-options"><button className={theme==="dark"?"theme-option chosen":"theme-option"} onClick={()=>setTheme("dark")}><Moon/><span><b>Dark theme</b><small>Black and gold terminal</small></span>{theme==="dark"&&<Check size={16}/>}</button><button className={theme==="light"?"theme-option chosen":"theme-option"} onClick={()=>setTheme("light")}><Sun/><span><b>Light theme</b><small>Clean bright workspace</small></span>{theme==="light"&&<Check size={16}/>}</button></div></div><div className="surface settings-card"><div className="panel-heading"><div><h2>Account & platform</h2><p>Paper account specifications.</p></div></div><div className="setting-line"><span>Account role</span><b>{isAdmin?"Administrator":me?.display_name}</b></div><div className="setting-line"><span>Starting virtual balance</span><b>$50.00</b></div><div className="setting-line"><span>Trading instrument</span><b>XAUUSD</b></div><div className="setting-line"><span>Leverage</span><b>1:1,000</b></div><div className="setting-line"><span>Contract size</span><b>100 oz / lot</b></div><div className="setting-line"><span>Price source</span><b>{state.quote?.source||"Unavailable"}</b></div><button className="btn btn-quiet btn-wide install-btn" onClick={()=>void refresh()}><RefreshCw size={15}/> Refresh account</button>{installPrompt&&<button className="btn btn-primary btn-wide install-btn" onClick={()=>void doInstall()}><Download size={15}/> Install Zuperior Arena</button>}</div><div className="surface settings-card"><div className="panel-heading"><div><h2>Market-data notes</h2><p>Quote and simulator limitations.</p></div></div><ul className="notes-list"><li>All balances and orders are virtual; no broker is connected.</li><li>The TradingView chart is an independent visual reference, not the simulator's price API.</li><li>Simulator execution uses OANDA practice pricing only when server credentials are configured; otherwise it uses the XAUS spot reference.</li><li>Free price updates are delayed and SL/TP or pending orders are checked when the backend refreshes a quote, not tick-by-tick.</li><li>This is a practice simulator, not an exchange-grade terminal.</li></ul></div></div>}
        <footer className="main-footer"><span>© 2026 ZUPERIOR ARENA</span><span>SIMULATED TRADING · NO REAL FUNDS</span></footer>
      </section>
    </div>
    <nav className="mobile-nav" aria-label="Primary navigation">{nav.map(n=><button key={n.name} onClick={()=>setTab(n.name)} className={tab===n.name?"active":""} aria-current={tab===n.name?"page":undefined}>{n.icon}<span>{n.label}</span>{n.name==="Positions"&&active.length>0&&<i>{active.length}</i>}</button>)}</nav>
    <div className="floating-refresh"><button onClick={()=>void refresh()} aria-label="Refresh data" disabled={refreshing}><RefreshCw size={17}/></button></div>
  </main>;
}
