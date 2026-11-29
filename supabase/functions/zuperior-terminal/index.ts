import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-zuperior-session, x-demo-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, "0")).join("");
};
const num = (value: unknown, label: string) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new Error("Invalid " + label);
  return parsed;
};
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type Instrument = {
  symbol: string; name: string; category: string; yahoo: string;
  contractSize: number; leverage: number; precision: number;
  minTick: number; quoteCurrency: string;
  conversionSymbol?: string; conversionInverted?: boolean;
};
type Quote = {
  symbol: string; mid: number; bid: number|null; ask: number|null; spread: number|null;
  source: string; provider: string; data_quality: "live"|"delayed"|"closed"|"stale";
  currency: string; market_state: string; execution_available: boolean;
  price_as_of: string; received_at: string; is_stale: boolean;
  change_percent: number|null; day_high: number|null; day_low: number|null; volume: number|null;
};
const I = (symbol:string,name:string,category:string,yahoo:string,contractSize:number,leverage:number,precision:number,quoteCurrency="USD",conversionSymbol?:string,conversionInverted=false):Instrument=>({
  symbol,name,category,yahoo,contractSize,leverage,precision,quoteCurrency,conversionSymbol,conversionInverted,
  minTick:precision===5?0.00001:precision===3?0.001:precision===2?0.01:0.1,
});
const INSTRUMENTS: Instrument[] = [
  I("EURUSD","Euro / US Dollar","Forex","EURUSD=X",100000,2000,5),
  I("GBPUSD","British Pound / US Dollar","Forex","GBPUSD=X",100000,2000,5),
  I("USDJPY","US Dollar / Japanese Yen","Forex","JPY=X",100000,2000,3,"JPY","USDJPY",true),
  I("USDCHF","US Dollar / Swiss Franc","Forex","CHF=X",100000,2000,5,"CHF","USDCHF",true),
  I("USDCAD","US Dollar / Canadian Dollar","Forex","CAD=X",100000,2000,5,"CAD","USDCAD",true),
  I("AUDUSD","Australian Dollar / US Dollar","Forex","AUDUSD=X",100000,2000,5),
  I("NZDUSD","New Zealand Dollar / US Dollar","Forex","NZDUSD=X",100000,2000,5),
  I("EURGBP","Euro / British Pound","Forex","EURGBP=X",100000,2000,5,"GBP","GBPUSD"),
  I("EURJPY","Euro / Japanese Yen","Forex","EURJPY=X",100000,2000,3,"JPY","USDJPY",true),
  I("GBPJPY","British Pound / Japanese Yen","Forex","GBPJPY=X",100000,2000,3,"JPY","USDJPY",true),
  I("AUDJPY","Australian Dollar / Japanese Yen","Forex","AUDJPY=X",100000,2000,3,"JPY","USDJPY",true),
  I("CADJPY","Canadian Dollar / Japanese Yen","Forex","CADJPY=X",100000,2000,3,"JPY","USDJPY",true),
  I("CHFJPY","Swiss Franc / Japanese Yen","Forex","CHFJPY=X",100000,2000,3,"JPY","USDJPY",true),
  I("NZDJPY","New Zealand Dollar / Japanese Yen","Forex","NZDJPY=X",100000,2000,3,"JPY","USDJPY",true),
  I("EURCHF","Euro / Swiss Franc","Forex","EURCHF=X",100000,2000,5,"CHF","USDCHF",true),
  I("EURCAD","Euro / Canadian Dollar","Forex","EURCAD=X",100000,2000,5,"CAD","USDCAD",true),
  I("EURAUD","Euro / Australian Dollar","Forex","EURAUD=X",100000,2000,5,"AUD","AUDUSD"),
  I("EURNZD","Euro / New Zealand Dollar","Forex","EURNZD=X",100000,2000,5,"NZD","NZDUSD"),
  I("GBPCAD","British Pound / Canadian Dollar","Forex","GBPCAD=X",100000,2000,5,"CAD","USDCAD",true),
  I("GBPAUD","British Pound / Australian Dollar","Forex","GBPAUD=X",100000,2000,5,"AUD","AUDUSD"),
  I("GBPNZD","British Pound / New Zealand Dollar","Forex","GBPNZD=X",100000,2000,5,"NZD","NZDUSD"),
  I("AUDCAD","Australian Dollar / Canadian Dollar","Forex","AUDCAD=X",100000,2000,5,"CAD","USDCAD",true),
  I("AUDNZD","Australian Dollar / New Zealand Dollar","Forex","AUDNZD=X",100000,2000,5,"NZD","NZDUSD"),
  I("NZDCAD","New Zealand Dollar / Canadian Dollar","Forex","NZDCAD=X",100000,2000,5,"CAD","USDCAD",true),
  I("NZDCHF","New Zealand Dollar / Swiss Franc","Forex","NZDCHF=X",100000,2000,5,"CHF","USDCHF",true),
  I("CADCHF","Canadian Dollar / Swiss Franc","Forex","CADCHF=X",100000,2000,5,"CHF","USDCHF",true),
  I("GBPCHF","British Pound / Swiss Franc","Forex","GBPCHF=X",100000,2000,5,"CHF","USDCHF",true),
  I("USDINR","US Dollar / Indian Rupee","Forex","INR=X",100000,2000,3,"INR","USDINR",true),
  I("USDHKD","US Dollar / Hong Kong Dollar","Forex","HKD=X",100000,2000,4,"HKD","USDHKD",true),
  I("USDSEK","US Dollar / Swedish Krona","Forex","SEK=X",100000,2000,4,"SEK","USDSEK",true),
  I("USDNOK","US Dollar / Norwegian Krone","Forex","NOK=X",100000,2000,4,"NOK","USDNOK",true),
  I("USDMXN","US Dollar / Mexican Peso","Forex","MXN=X",100000,2000,4,"MXN","USDMXN",true),
  I("XAUUSD","Gold / US Dollar","Commodities","XAUUSD=X",100,500,2),
  I("XAGUSD","Silver / US Dollar","Commodities","XAGUSD=X",5000,500,3),
  I("USOIL","WTI Crude Oil","Commodities","CL=F",1000,200,2),
  I("UKOIL","Brent Crude Oil","Commodities","BZ=F",1000,200,2),
  I("NATGAS","Natural Gas","Commodities","NG=F",10000,100,3),
  I("COPPER","Copper","Commodities","HG=F",25000,100,4),
  I("CORN","Corn","Commodities","ZC=F",5000,100,2),
  I("WHEAT","Wheat","Commodities","ZW=F",5000,100,2),
  I("COFFEE","Coffee","Commodities","KC=F",37500,100,2),
  I("SUGAR","Sugar","Commodities","SB=F",112000,100,2),
  I("US30","Dow Jones 30","Indices","^DJI",1,200,2),
  I("US500","S&P 500","Indices","^GSPC",1,200,2),
  I("NAS100","Nasdaq 100","Indices","^NDX",1,200,2),
  I("VIX","Volatility Index","Indices","^VIX",1,100,2),
  I("GER40","Germany 40","Indices","^GDAXI",1,100,2),
  I("UK100","FTSE 100","Indices","^FTSE",1,100,2),
  I("JP225","Nikkei 225","Indices","^N225",1,100,2,"JPY","USDJPY",true),
  I("AUS200","Australia 200","Indices","^AXJO",1,100,2,"AUD","AUDUSD"),
  I("FRA40","France 40","Indices","^FCHI",1,100,2),
  I("HK50","Hang Seng","Indices","^HSI",1,100,2,"HKD","USDHKD",true),
  I("NIFTY50","Nifty 50","Indices","^NSEI",1,100,2,"INR","USDINR",true),
  I("BANKNIFTY","Nifty Bank","Indices","^NSEBANK",1,100,2,"INR","USDINR",true),
  I("SENSEX","BSE Sensex","Indices","^BSESN",1,100,2,"INR","USDINR",true),
  I("AAPL","Apple","Stocks","AAPL",1,20,2),
  I("MSFT","Microsoft","Stocks","MSFT",1,20,2),
  I("NVDA","NVIDIA","Stocks","NVDA",1,20,2),
  I("AMZN","Amazon","Stocks","AMZN",1,20,2),
  I("GOOGL","Alphabet A","Stocks","GOOGL",1,20,2),
  I("META","Meta Platforms","Stocks","META",1,20,2),
  I("TSLA","Tesla","Stocks","TSLA",1,20,2),
  I("AVGO","Broadcom","Stocks","AVGO",1,20,2),
  I("AMD","AMD","Stocks","AMD",1,20,2),
  I("NFLX","Netflix","Stocks","NFLX",1,20,2),
  I("ORCL","Oracle","Stocks","ORCL",1,20,2),
  I("CRM","Salesforce","Stocks","CRM",1,20,2),
  I("JPM","JPMorgan Chase","Stocks","JPM",1,20,2),
  I("V","Visa","Stocks","V",1,20,2),
  I("MA","Mastercard","Stocks","MA",1,20,2),
  I("WMT","Walmart","Stocks","WMT",1,20,2),
  I("COST","Costco","Stocks","COST",1,20,2),
  I("DIS","Disney","Stocks","DIS",1,20,2),
  I("KO","Coca-Cola","Stocks","KO",1,20,2),
  I("BA","Boeing","Stocks","BA",1,20,2),
  I("XOM","Exxon Mobil","Stocks","XOM",1,20,2),
  I("CVX","Chevron","Stocks","CVX",1,20,2),
  I("LLY","Eli Lilly","Stocks","LLY",1,20,2),
  I("UNH","UnitedHealth","Stocks","UNH",1,20,2),
  I("ABBV","AbbVie","Stocks","ABBV",1,20,2),
  I("PFE","Pfizer","Stocks","PFE",1,20,2),
  I("BAC","Bank of America","Stocks","BAC",1,20,2),
  I("GS","Goldman Sachs","Stocks","GS",1,20,2),
  I("C","Citigroup","Stocks","C",1,20,2),
  I("MCD","McDonald's","Stocks","MCD",1,20,2),
  I("NKE","Nike","Stocks","NKE",1,20,2),
  I("CSCO","Cisco","Stocks","CSCO",1,20,2),
  I("INTC","Intel","Stocks","INTC",1,20,2),
  I("ADBE","Adobe","Stocks","ADBE",1,20,2),
  I("QCOM","Qualcomm","Stocks","QCOM",1,20,2),
  I("IBM","IBM","Stocks","IBM",1,20,2),
  I("GE","GE Aerospace","Stocks","GE",1,20,2),
  I("CAT","Caterpillar","Stocks","CAT",1,20,2),
  I("DE","Deere","Stocks","DE",1,20,2),
  I("BRKB","Berkshire Hathaway B","Stocks","BRK-B",1,20,2),
  I("TMO","Thermo Fisher","Stocks","TMO",1,20,2),
  I("GME","GameStop","Stocks","GME",1,20,2),
  I("PYPL","PayPal","Stocks","PYPL",1,20,2),
  I("UBER","Uber","Stocks","UBER",1,20,2),
  I("SHOP","Shopify","Stocks","SHOP",1,20,2),
  I("PLTR","Palantir","Stocks","PLTR",1,20,2),
  I("ARM","Arm Holdings","Stocks","ARM",1,20,2),
  I("MU","Micron","Stocks","MU",1,20,2),
  I("T","AT&T","Stocks","T",1,20,2),
  I("VZ","Verizon","Stocks","VZ",1,20,2),
  I("BTCUSD","Bitcoin / US Dollar","Crypto","BTC-USD",1,10,2),
  I("ETHUSD","Ethereum / US Dollar","Crypto","ETH-USD",1,10,2),
  I("SOLUSD","Solana / US Dollar","Crypto","SOL-USD",1,10,3),
  I("XRPUSD","XRP / US Dollar","Crypto","XRP-USD",1,10,4),
  I("BNBUSD","BNB / US Dollar","Crypto","BNB-USD",1,10,2),
  I("ADAUSD","Cardano / US Dollar","Crypto","ADA-USD",1,10,4),
  I("DOGEUSD","Dogecoin / US Dollar","Crypto","DOGE-USD",1,10,5),
  I("AVAXUSD","Avalanche / US Dollar","Crypto","AVAX-USD",1,10,3),
  I("LINKUSD","Chainlink / US Dollar","Crypto","LINK-USD",1,10,3),
  I("DOTUSD","Polkadot / US Dollar","Crypto","DOT-USD",1,10,3),
  I("BCHUSD","Bitcoin Cash / US Dollar","Crypto","BCH-USD",1,10,2),
  I("LTCUSD","Litecoin / US Dollar","Crypto","LTC-USD",1,10,2),
  I("XLMUSD","Stellar / US Dollar","Crypto","XLM-USD",1,10,4),
  I("UNIUSD","Uniswap / US Dollar","Crypto","UNI-USD",1,10,3),
  I("ATOMUSD","Cosmos / US Dollar","Crypto","ATOM-USD",1,10,3),
  I("NEARUSD","NEAR / US Dollar","Crypto","NEAR-USD",1,10,3),
  I("TRXUSD","TRON / US Dollar","Crypto","TRX-USD",1,10,5),
  I("SHIBUSD","Shiba Inu / US Dollar","Crypto","SHIB-USD",1,10,7),
];
const bySymbol = new Map(INSTRUMENTS.map(x => [x.symbol,x]));
const defaultWatchlist = ["EURUSD","GBPUSD","USDJPY","XAUUSD","NAS100","US30","BTCUSD"];
const publicInstrument = (i:Instrument) => ({symbol:i.symbol,name:i.name,category:i.category,precision:i.precision,leverage:i.leverage,contractSize:i.contractSize,quoteCurrency:i.quoteCurrency,conversionSymbol:i.conversionSymbol,conversionInverted:i.conversionInverted});
const twelveDataSymbol = (i:Instrument):string|null => {
  const commodities:Record<string,string>={XAUUSD:"XAU/USD",XAGUSD:"XAG/USD",USOIL:"WTI/USD",UKOIL:"BRENT/USD",NATGAS:"NATURALGAS/USD",COPPER:"COPPER/USD",CORN:"CORN/USD",WHEAT:"WHEAT/USD",COFFEE:"COFFEE/USD",SUGAR:"SUGAR/USD"};
  const indices:Record<string,string>={US30:"DJI",US500:"SPX",NAS100:"NDX",VIX:"VIX",GER40:"DAX",UK100:"FTSE",JP225:"NI225",AUS200:"ASX",FRA40:"CAC40",HK50:"HSI",NIFTY50:"NIFTY",BANKNIFTY:"BANKNIFTY",SENSEX:"SENSEX"};
  if(i.category==="Forex"&&i.symbol.length===6)return i.symbol.slice(0,3)+"/"+i.symbol.slice(3);
  if(i.category==="Crypto"&&i.symbol.endsWith("USD"))return i.symbol.slice(0,-3)+"/USD";
  if(i.category==="Commodities")return commodities[i.symbol]||null;
  if(i.category==="Indices")return indices[i.symbol]||null;
  if(i.category==="Stocks")return i.symbol==="BRKB"?"BRK.B":i.symbol;
  return null;
};

function supabase() {
  const url=Deno.env.get("SUPABASE_URL");
  const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key) throw new Error("Supabase server configuration is missing");
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
async function getAccount(db:any, token:string) {
  const tokenHash=await sha256(token);
  const {data:session,error:sessionError}=await db.from("demo_sessions").select("account_id,expires_at").eq("token_hash",tokenHash).maybeSingle();
  if(sessionError) throw sessionError;
  if(session && new Date(session.expires_at).getTime()>Date.now()) {
    const {data:account,error}=await db.from("demo_accounts").select("*").eq("id",session.account_id).single();
    if(error) throw error;
    return account;
  }
  const {data:account,error:accountError}=await db.from("demo_accounts").insert({display_name:"Paper Account",currency:"USD",balance:10000,credit:0,leverage:2000}).select("*").single();
  if(accountError) throw accountError;
  const {error:prefError}=await db.from("demo_preferences").insert({account_id:account.id,watchlist_symbols:defaultWatchlist,active_symbol:"EURUSD",timeframe:"1m",chart_layout:1,chart_slots:["EURUSD"]});
  if(prefError) throw prefError;
  const {error:insertError}=await db.from("demo_sessions").upsert({token_hash:tokenHash,account_id:account.id,expires_at:new Date(Date.now()+90*86400000).toISOString()},{onConflict:"token_hash"});
  if(insertError) throw insertError;
  return account;
}
async function saveQuote(db:any, quote:Quote) {
  const {error}=await db.from("demo_quote_cache").upsert({
    symbol:quote.symbol,mid:quote.mid,bid:quote.bid,ask:quote.ask,spread:quote.spread,
    source:quote.source,provider:quote.provider,data_quality:quote.data_quality,
    change_percent:quote.change_percent,day_high:quote.day_high,day_low:quote.day_low,volume:quote.volume,
    currency:quote.currency,market_state:quote.market_state,price_as_of:quote.price_as_of,
    received_at:quote.received_at,
  },{onConflict:"symbol"});
  if(error)throw error;
}
async function fetchCoinbaseQuote(db:any, instrument:Instrument):Promise<Quote|null> {
  // Crypto catalogue entries carry Coinbase BASE-QUOTE product ids in their existing product mapping.
  const productId=instrument.category==="Crypto"&&instrument.yahoo.includes("-")?instrument.yahoo:null;
  if(!productId)return null;
  try {
    const response=await fetch("https://api.exchange.coinbase.com/products/"+encodeURIComponent(productId)+"/ticker",{
      headers:{"Accept":"application/json","User-Agent":"ZuperiorTerminal/1.0"},
      signal:AbortSignal.timeout(7000),
    });
    if(!response.ok)return null;
    const data=await response.json();
    const mid=Number(data?.price),rawBid=Number(data?.bid),rawAsk=Number(data?.ask);
    if(!Number.isFinite(mid)||mid<=0||!Number.isFinite(rawBid)||!Number.isFinite(rawAsk)||rawBid<=0||rawAsk<rawBid)return null;
    const asOf=Date.parse(String(data?.time||""));
    if(!Number.isFinite(asOf))return null;
    const received=new Date(),ageSeconds=(received.getTime()-asOf)/1000;
    const isStale=ageSeconds < -30 || ageSeconds > 120;
    const quote:Quote={
      symbol:instrument.symbol,mid,bid:rawBid,ask:rawAsk,spread:rawAsk-rawBid,
      source:"Coinbase Exchange · public REST ticker",provider:"Coinbase Exchange",
      data_quality:isStale?"stale":"live",currency:"USD",market_state:"OPEN",
      execution_available:!isStale,price_as_of:new Date(asOf).toISOString(),
      received_at:received.toISOString(),is_stale:isStale,
      change_percent:null,day_high:null,day_low:null,
      volume:Number.isFinite(Number(data?.volume))?Number(data.volume):null,
    };
    await saveQuote(db,quote);
    return quote;
  } catch {
    return null;
  }
}
async function fetchMarketQuote(db:any, symbol:string):Promise<Quote|null> {
  const instrument=bySymbol.get(symbol);
  if(!instrument)return null;
  const {data:cached}=await db.from("demo_quote_cache").select("*").eq("symbol",symbol).maybeSingle();
  // Keep licensed REST snapshots cached to protect credits, but refresh Coinbase crypto quotes frequently for live position P&L.
  const cacheTtlMs=cached?.provider==="Coinbase Exchange"?5000:45000;
  if(cached && Date.now()-new Date(cached.received_at).getTime()<cacheTtlMs) {
    const bid=cached.bid==null?null:Number(cached.bid),ask=cached.ask==null?null:Number(cached.ask);
    return {...cached,bid,ask,spread:cached.spread==null?null:Number(cached.spread),
      execution_available:Boolean(bid!=null&&ask!=null&&!cached.is_stale&&cached.data_quality==="live")};
  }
  const apiKey=Deno.env.get("TWELVE_DATA_API_KEY")||"";
  if(!apiKey) {
    if(instrument.category==="Crypto") {
      const exchangeQuote=await fetchCoinbaseQuote(db,instrument);
      if(exchangeQuote)return exchangeQuote;
    }
    if(cached)return {...cached,bid:null,ask:null,spread:null,is_stale:true,data_quality:"stale",
      execution_available:false,source:"Market-data provider not configured · cached value"};
    return null;
  }
  try {
    const providerSymbol=twelveDataSymbol(instrument);
    if(!providerSymbol)throw new Error("No Twelve Data symbol mapping for "+symbol);
    const url=new URL("https://api.twelvedata.com/quote");
    url.searchParams.set("symbol",providerSymbol);
    url.searchParams.set("interval","1min");
    url.searchParams.set("timezone","UTC");
    const response=await fetch(url.toString(),{
      headers:{"Accept":"application/json","Authorization":"apikey "+apiKey},
      signal:AbortSignal.timeout(8000),
    });
    if(!response.ok)throw new Error("Twelve Data returned HTTP "+response.status);
    const data=await response.json();
    if(data?.status==="error"||data?.code)throw new Error(String(data?.message||"Twelve Data quote unavailable"));
    const mid=Number(data?.close??data?.price);
    if(!Number.isFinite(mid)||mid<=0)throw new Error("Twelve Data returned no valid price");
    const rawBid=Number(data?.bid),rawAsk=Number(data?.ask);
    const hasBid=Number.isFinite(rawBid)&&rawBid>0;
    const hasAsk=Number.isFinite(rawAsk)&&rawAsk>0;
    const hasBidAsk=hasBid&&hasAsk&&rawAsk>=rawBid;
    const bid=hasBidAsk?rawBid:null,ask=hasBidAsk?rawAsk:null;
    const asOf=Number(data?.last_quote_at??data?.timestamp??Math.floor(Date.now()/1000));
    const received=new Date();
    const marketOpen=data?.is_market_open===true;
    const ageSeconds=Math.max(0,(received.getTime()-asOf*1000)/1000);
    const isStale=marketOpen?ageSeconds>120:ageSeconds>86400;
    const quality:Quote["data_quality"]=isStale?"stale":marketOpen?"live":"closed";
    const quote:Quote={
      symbol,mid,bid,ask,spread:hasBidAsk?ask!-bid!:null,
      source:"Twelve Data · "+(quality==="live"?"fresh snapshot":quality==="closed"?"last market close":"stale snapshot"),
      provider:"Twelve Data",data_quality:quality,
      execution_available:Boolean(hasBidAsk&&!isStale&&marketOpen),
      currency:String(data?.currency||instrument.quoteCurrency),
      market_state:marketOpen?"OPEN":"CLOSED",
      price_as_of:new Date(asOf*1000).toISOString(),
      received_at:received.toISOString(),is_stale:isStale,
      change_percent:Number.isFinite(Number(data?.percent_change))?Number(data.percent_change):null,
      day_high:Number.isFinite(Number(data?.high))?Number(data.high):null,
      day_low:Number.isFinite(Number(data?.low))?Number(data.low):null,
      volume:Number.isFinite(Number(data?.volume))?Number(data.volume):null,
    };
    if((!quote.execution_available||quote.is_stale)&&instrument.category==="Crypto") {
      const exchangeQuote=await fetchCoinbaseQuote(db,instrument);
      if(exchangeQuote)return exchangeQuote;
    }
    await saveQuote(db,quote);
    return quote;
  }catch(error){
    if(instrument.category==="Crypto") {
      const exchangeQuote=await fetchCoinbaseQuote(db,instrument);
      if(exchangeQuote)return exchangeQuote;
    }
    if(cached){
      const bid=cached.bid==null?null:Number(cached.bid),ask=cached.ask==null?null:Number(cached.ask);
      return {...cached,bid,ask,spread:cached.spread==null?null:Number(cached.spread),
        is_stale:true,data_quality:"stale",execution_available:false,
        source:"Twelve Data · cached last value"};
    }
    return null;
  }
}
function usdConversion(symbol:string,quoteMap:Map<string,Quote>) {
  const inst=bySymbol.get(symbol);
  if(!inst||inst.quoteCurrency==="USD") return 1;
  if(!inst.conversionSymbol) return null;
  const q=quoteMap.get(inst.conversionSymbol);
  if(!q||q.is_stale) return null;
  return inst.conversionInverted?1/q.mid:q.mid;
}
function pnlUsd(instrument:Instrument,side:string,lots:number,entry:number,exit:number,quoteMap:Map<string,Quote>) {
  const direction=side==="BUY"?1:-1;
  const raw=(exit-entry)*instrument.contractSize*lots*direction;
  const fx=usdConversion(instrument.symbol,quoteMap);
  return fx==null?null:raw*fx;
}
async function closeOrder(db:any,accountId:string,order:any,quote:Quote,quoteMap:Map<string,Quote>,reason="manual") {
  const instrument=bySymbol.get(order.symbol);
  if(!instrument||order.entry_price==null||!quote.execution_available||quote.bid==null||quote.ask==null)return;
  const exit=order.side==="BUY"?quote.bid:quote.ask;
  const profit=pnlUsd(instrument,order.side,Number(order.lots),Number(order.entry_price),exit,quoteMap);
  if(profit==null) return;
  const {error}=await db.rpc("close_demo_order",{p_account_id:accountId,p_order_id:order.id,p_exit_price:exit,p_realized_profit:Number(profit.toFixed(8))});
  if(error) throw error;
}
async function processMarket(db:any,accountId:string,quotes:Map<string,Quote>) {
  const {data:active,error}=await db.from("demo_orders").select("*").eq("account_id",accountId).in("status",["open","pending"]);
  if(error||!active)return;
  for(const order of active) {
    const quote=quotes.get(order.symbol);
    if(!quote||quote.is_stale||!quote.execution_available||quote.bid==null||quote.ask==null)continue;
    if(order.status==="pending") {
      const price=order.side==="BUY"?quote.ask:quote.bid;
      const level=Number(order.trigger_price);
      const hit=order.side==="BUY"
        ?(order.order_type==="LIMIT"?price<=level:price>=level)
        :(order.order_type==="LIMIT"?price>=level:price<=level);
      if(!hit)continue;
      const {error:fillError}=await db.from("demo_orders").update({status:"open",entry_price:price,opened_at:new Date().toISOString(),spread_at_entry:quote.spread}).eq("id",order.id).eq("status","pending");
      if(fillError)continue;
      order.status="open";order.entry_price=price;
    }
    if(order.status==="open") {
      const mark=order.side==="BUY"?quote.bid:quote.ask;
      const sl=order.stop_loss==null?null:Number(order.stop_loss);
      const tp=order.take_profit==null?null:Number(order.take_profit);
      const slHit=sl!=null&&(order.side==="BUY"?mark<=sl:mark>=sl);
      const tpHit=tp!=null&&(order.side==="BUY"?mark>=tp:mark<=tp);
      if(slHit||tpHit) await closeOrder(db,accountId,order,quote,quotes,slHit?"stop-loss":"take-profit");
    }
  }
}
async function loadState(db:any,account:any,symbols:string[]) {
  const {data:prefs}=await db.from("demo_preferences").select("*").eq("account_id",account.id).maybeSingle();
  const watchlist=(prefs?.watchlist_symbols||defaultWatchlist).filter((s:string)=>bySymbol.has(s));
  const {data:active}=await db.from("demo_orders").select("*").eq("account_id",account.id).in("status",["open","pending"]).order("created_at",{ascending:false});
  const {data:closed}=await db.from("demo_orders").select("*").eq("account_id",account.id).eq("status","closed").order("closed_at",{ascending:false}).limit(100);
  const {data:alerts}=await db.from("demo_alerts").select("*").eq("account_id",account.id).order("created_at",{ascending:false}).limit(100);
  const visible=[...new Set([...symbols,...watchlist.slice(0,8),...(active||[]).map((x:any)=>x.symbol),...(alerts||[]).filter((x:any)=>x.status==="active").map((x:any)=>x.symbol)])].filter(s=>bySymbol.has(s));
  const needed=[...new Set([...visible,...visible.map((s:string)=>bySymbol.get(s)?.conversionSymbol).filter(Boolean)])].filter(s=>bySymbol.has(s as string)).slice(0,30) as string[];
  const quotesList=await Promise.all(needed.map(s=>fetchMarketQuote(db,s)));
  const quoteMap=new Map<string,Quote>();
  for(const q of quotesList)if(q)quoteMap.set(q.symbol,q);
  await processMarket(db,account.id,quoteMap);
  const triggered:string[]=[];
  for(const alert of (alerts||[]).filter((a:any)=>a.status==="active")) {
    const q=quoteMap.get(alert.symbol);if(!q||q.is_stale)continue;
    const hit=alert.condition==="ABOVE"?q.mid>=Number(alert.target_price):q.mid<=Number(alert.target_price);
    if(hit) {
      await db.from("demo_alerts").update({status:"triggered",triggered_at:new Date().toISOString()}).eq("id",alert.id);
      triggered.push(alert.id);
    }
  }
  const [{data:accountNow},{data:activeNow},{data:closedNow},{data:alertsNow}]=await Promise.all([
    db.from("demo_accounts").select("*").eq("id",account.id).single(),
    db.from("demo_orders").select("*").eq("account_id",account.id).in("status",["open","pending"]).order("created_at",{ascending:false}),
    db.from("demo_orders").select("*").eq("account_id",account.id).eq("status","closed").order("closed_at",{ascending:false}).limit(100),
    db.from("demo_alerts").select("*").eq("account_id",account.id).order("created_at",{ascending:false}).limit(100),
  ]);
  const floating=(activeNow||[]).filter((o:any)=>o.status==="open").reduce((sum:number,o:any)=>{
    const inst=bySymbol.get(o.symbol),q=quoteMap.get(o.symbol);
    if(!inst||!q||q.is_stale||!q.execution_available||o.entry_price==null)return sum;
    const exit=o.side==="BUY"?q.bid:q.ask;
    return sum+(pnlUsd(inst,o.side,Number(o.lots),Number(o.entry_price),exit,quoteMap)||0);
  },0);
  const margin=(activeNow||[]).reduce((sum:number,o:any)=>sum+Number(o.margin_used||0),0);
  const balance=Number(accountNow?.balance||0),equity=balance+floating+Number(accountNow?.credit||0);
  const accountSummary={
    display_name:accountNow?.display_name||"Paper Account",currency:accountNow?.currency||"USD",
    balance,credit:Number(accountNow?.credit||0),equity,free_margin:equity-margin,margin,
    margin_level:margin>0?equity/margin*100:0,total_pnl:equity-10000,floating_pnl:floating,
    trading_paused:Boolean(accountNow?.trading_paused),leverage:Number(accountNow?.leverage||2000),
  };
  const enriched=(activeNow||[]).map((o:any)=>{
    const q=quoteMap.get(o.symbol),inst=bySymbol.get(o.symbol);
    const current=q&&q.execution_available?(o.side==="BUY"?q.bid:q.ask):null;
    const profit=inst&&q&&!q.is_stale&&q.execution_available&&current!=null&&o.entry_price!=null?pnlUsd(inst,o.side,Number(o.lots),Number(o.entry_price),current,quoteMap):null;
    return {...o,current_price:current,floating_pnl:profit};
  });
  return {
    account:accountSummary,
    instruments:INSTRUMENTS.map(publicInstrument),
    quotes:[...quoteMap.values()],
    orders:enriched,closed:closedNow||[],alerts:alertsNow||[],
    triggered_alert_ids:triggered,
    preferences:prefs||{watchlist_symbols:defaultWatchlist,active_symbol:"EURUSD",timeframe:"1m",chart_layout:1,chart_slots:["EURUSD"],order_mode:"regular"},
    market_data:{provider:"Twelve Data + Coinbase Exchange",configured:Boolean(Deno.env.get("TWELVE_DATA_API_KEY")),twelve_data_configured:Boolean(Deno.env.get("TWELVE_DATA_API_KEY")),crypto_fallback_available:true,mode:"REST snapshots",streaming:false,quotes_with_execution:quotesList.filter((q:any)=>q?.execution_available).length,quotes_loaded:quoteMap.size},
    server_time:new Date().toISOString(),
  };
}

Deno.serve(async(req:Request)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return reply({error:"Method not allowed"},405);
  try {
    const token=req.headers.get("x-zuperior-session")||req.headers.get("x-demo-token")||"";
    if(token.length<32)return reply({error:"Demo session is missing. Refresh the terminal."},401);
    const db=supabase();
    const account=await getAccount(db,token);
    const body=await req.json().catch(()=>({}));
    const action=String(body.action||"state");
    if(action==="state") {
      const symbols=Array.isArray(body.symbols)?body.symbols.map(String):[];
      return reply(await loadState(db,account,symbols));
    }
    if(action==="order") {
      if(account.trading_paused)return reply({error:"Kill Switch is active. Trading is paused."},423);
      const symbol=String(body.symbol||"").toUpperCase(),inst=bySymbol.get(symbol);
      if(!inst)return reply({error:"Instrument is not available in the market catalogue."},400);
      const quote=await fetchMarketQuote(db,symbol);
      if(!quote||quote.is_stale)return reply({error:"A fresh market-data quote is not available for "+symbol+(inst.category==="Crypto"?". The public Coinbase Exchange feed may not list this product.":"; configure TWELVE_DATA_API_KEY in Supabase Edge Function secrets.")},503);
      if(!quote.execution_available||quote.bid==null||quote.ask==null)return reply({error:quote.provider+" did not return a fresh executable bid/ask for "+symbol+"."},409);
      if(quote.market_state==="CLOSED")return reply({error:"The market is closed for "+symbol+"."},409);
      const side=String(body.side||"").toUpperCase(),type=String(body.order_type||"MARKET").toUpperCase();
      if(!["BUY","SELL"].includes(side)||!["MARKET","LIMIT","STOP"].includes(type))return reply({error:"Invalid order parameters."},400);
      const lots=num(body.lots,"volume");
      if(lots<0.01||lots>100)return reply({error:"Volume must be between 0.01 and 100 lots."},400);
      const trigger=body.trigger_price==null?null:num(body.trigger_price,"trigger price");
      const stop=body.stop_loss==null||body.stop_loss===""?null:num(body.stop_loss,"stop loss");
      const take=body.take_profit==null||body.take_profit===""?null:num(body.take_profit,"take profit");
      const entry=side==="BUY"?quote.ask:quote.bid;
      if(type!=="MARKET"&&trigger==null)return reply({error:"Set a trigger price for a pending order."},400);
      const validationPrice=type==="MARKET"?entry:Number(trigger);
      if(stop!=null&&((side==="BUY"&&stop>=validationPrice)||(side==="SELL"&&stop<=validationPrice)))return reply({error:"Stop Loss is on the wrong side of the order price."},400);
      if(take!=null&&((side==="BUY"&&take<=validationPrice)||(side==="SELL"&&take>=validationPrice)))return reply({error:"Take Profit is on the wrong side of the order price."},400);
      const orderQuotes=new Map<string,Quote>([[quote.symbol,quote]]);
      if(inst.conversionSymbol){
        const conversion=await fetchMarketQuote(db,inst.conversionSymbol);
        if(!conversion||conversion.is_stale)return reply({error:"A fresh USD conversion quote is required for "+symbol+"."},503);
        orderQuotes.set(conversion.symbol,conversion);
      }
      const conversionRate=usdConversion(symbol,orderQuotes);
      if(conversionRate==null)return reply({error:"USD conversion is unavailable for "+symbol+"."},503);
      const margin=quote.mid*inst.contractSize*lots*conversionRate/inst.leverage;
      const {data:order,error}=await db.rpc("create_demo_order",{
        p_account_id:account.id,p_symbol:symbol,p_side:side,p_order_type:type,p_lots:lots,
        p_entry_price:entry,p_trigger_price:trigger,p_stop_loss:stop,p_take_profit:take,
        p_contract_size:inst.contractSize,p_leverage:inst.leverage,p_margin_used:margin,p_spread:quote.spread,
      });
      if(error)return reply({error:error.message||"Order rejected"},400);
      return reply({ok:true,order,state:await loadState(db,account,[symbol])});
    }
    if(action==="close_order"||action==="cancel_order") {
      const orderId=String(body.order_id||"");
      const {data:order}=await db.from("demo_orders").select("*").eq("id",orderId).eq("account_id",account.id).maybeSingle();
      if(!order)return reply({error:"Order not found"},404);
      if(action==="cancel_order") {
        if(order.status!=="pending")return reply({error:"Only pending orders can be cancelled."},409);
        await db.from("demo_orders").update({status:"cancelled"}).eq("id",order.id);
      } else {
        if(order.status!=="open")return reply({error:"Only open positions can be closed."},409);
        const instrument=bySymbol.get(order.symbol)!;
        const symbols=[order.symbol,...(instrument.conversionSymbol?[instrument.conversionSymbol]:[])];
        const qlist=await Promise.all(symbols.map(s=>fetchMarketQuote(db,s)));
        const quoteMap=new Map<string,Quote>();for(const q of qlist)if(q)quoteMap.set(q.symbol,q);
        const quote=quoteMap.get(order.symbol);
        if(!quote||quote.is_stale||!quote.execution_available)return reply({error:"A fresh executable bid/ask quote is required to close this position."},503);
        await closeOrder(db,account.id,order,quote,quoteMap);
      }
      return reply({ok:true,state:await loadState(db,account,[order.symbol])});
    }
    if(action==="create_alert") {
      const symbol=String(body.symbol||"").toUpperCase(),inst=bySymbol.get(symbol);
      const price=num(body.target_price,"alert price"),condition=String(body.condition||"ABOVE").toUpperCase();
      if(!inst||!["ABOVE","BELOW"].includes(condition)||price<=0)return reply({error:"Invalid price alert."},400);
      const {data:alert,error}=await db.from("demo_alerts").insert({account_id:account.id,symbol,condition,target_price:price}).select("*").single();
      if(error)throw error;
      return reply({ok:true,alert,state:await loadState(db,account,[symbol])});
    }
    if(action==="cancel_alert") {
      const id=String(body.alert_id||"");
      const {error}=await db.from("demo_alerts").update({status:"cancelled"}).eq("id",id).eq("account_id",account.id).eq("status","active");
      if(error)throw error;
      return reply({ok:true,state:await loadState(db,account,[])});
    }
    if(action==="kill_switch") {
      const paused=Boolean(body.paused);
      const {error}=await db.from("demo_accounts").update({trading_paused:paused,updated_at:new Date().toISOString()}).eq("id",account.id);
      if(error)throw error;
      return reply({ok:true,state:await loadState(db,account,[])});
    }
    if(action==="close_all") {
      const {data:open}=await db.from("demo_orders").select("*").eq("account_id",account.id).eq("status","open");
      const orderSymbols=[...new Set((open||[]).map((o:any)=>o.symbol))];
      const symbols=[...new Set([...orderSymbols,...orderSymbols.map((s:string)=>bySymbol.get(s)?.conversionSymbol).filter(Boolean)])].filter(s=>bySymbol.has(s as string)) as string[];
      const fetched=await Promise.all(symbols.map((s:string)=>fetchMarketQuote(db,s)));
      const quoteMap=new Map<string,Quote>();for(const q of fetched)if(q)quoteMap.set(q.symbol,q);
      for(const order of open||[]) {
        const quote=quoteMap.get(order.symbol);
        if(quote&&!quote.is_stale&&quote.execution_available)await closeOrder(db,account.id,order,quote,quoteMap);
      }
      return reply({ok:true,state:await loadState(db,account,symbols)});
    }
    if(action==="save_preferences") {
      const watchlist=Array.isArray(body.watchlist_symbols)?body.watchlist_symbols.map((s:string)=>String(s).toUpperCase()).filter((s:string)=>bySymbol.has(s)).slice(0,60):defaultWatchlist;
      const slots=Array.isArray(body.chart_slots)?body.chart_slots.map((s:string)=>String(s).toUpperCase()).filter((s:string)=>bySymbol.has(s)).slice(0,8):[String(body.active_symbol||"EURUSD")];
      const layout=[1,2,4,8].includes(Number(body.chart_layout))?Number(body.chart_layout):1;
      const timeframe=String(body.timeframe||"1m");
      const orderMode=["regular","one-click","risk-calculator"].includes(String(body.order_mode))?String(body.order_mode):"regular";
      const {error}=await db.from("demo_preferences").upsert({
        account_id:account.id,watchlist_symbols:watchlist,active_symbol:bySymbol.has(String(body.active_symbol||"").toUpperCase())?String(body.active_symbol).toUpperCase():"EURUSD",
        timeframe,chart_layout:layout,chart_slots:slots,order_mode:orderMode,updated_at:new Date().toISOString(),
      },{onConflict:"account_id"});
      if(error)throw error;
      return reply({ok:true,state:await loadState(db,account,slots)});
    }
    if(action==="reset_demo") {
      await db.from("demo_orders").update({status:"cancelled"}).eq("account_id",account.id).in("status",["open","pending"]);
      const {error}=await db.from("demo_accounts").update({balance:10000,credit:0,trading_paused:false,updated_at:new Date().toISOString()}).eq("id",account.id);
      if(error)throw error;
      return reply({ok:true,state:await loadState(db,account,defaultWatchlist)});
    }
    return reply({error:"Unknown terminal action."},400);
  } catch(error) {
    return reply({error:error instanceof Error?error.message:"Unexpected terminal error"},500);
  }
});