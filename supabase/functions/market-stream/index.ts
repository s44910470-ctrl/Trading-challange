import { createClient } from "npm:@supabase/supabase-js@2";

const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), {status, headers: {"Content-Type":"application/json","Cache-Control":"no-store"}});

const sha256 = async (value: string) => {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,"0")).join("");
};

const FOREX = new Set([
  "EURUSD","GBPUSD","USDJPY","USDCHF","USDCAD","AUDUSD","NZDUSD","EURGBP","EURJPY","GBPJPY",
  "AUDJPY","CADJPY","CHFJPY","NZDJPY","EURCHF","EURCAD","EURAUD","EURNZD","GBPCAD","GBPAUD",
  "GBPNZD","AUDCAD","AUDNZD","NZDCAD","NZDCHF","CADCHF","GBPCHF","USDINR","USDHKD","USDSEK",
  "USDNOK","USDMXN"
]);
const CRYPTO = new Set([
  "BTCUSD","ETHUSD","SOLUSD","XRPUSD","BNBUSD","ADAUSD","DOGEUSD","AVAXUSD","LINKUSD","DOTUSD",
  "BCHUSD","LTCUSD","XLMUSD","UNIUSD","ATOMUSD","NEARUSD","TRXUSD","SHIBUSD"
]);
const STOCKS = new Set([
  "AAPL","MSFT","NVDA","AMZN","GOOGL","META","TSLA","AVGO","AMD","NFLX","ORCL","CRM","JPM","V","MA",
  "WMT","COST","DIS","KO","BA","XOM","CVX","LLY","UNH","ABBV","PFE","BAC","GS","C","MCD","NKE","CSCO",
  "INTC","ADBE","QCOM","IBM","GE","CAT","DE","BRKB","TMO","GME","PYPL","UBER","SHOP","PLTR","ARM","MU","T","VZ"
]);
const COMMODITIES:Record<string,string>={
  XAUUSD:"XAU/USD",XAGUSD:"XAG/USD",USOIL:"WTI/USD",UKOIL:"BRENT/USD",NATGAS:"NATURALGAS/USD",
  COPPER:"COPPER/USD",CORN:"CORN/USD",WHEAT:"WHEAT/USD",COFFEE:"COFFEE/USD",SUGAR:"SUGAR/USD"
};
const INDICES:Record<string,string>={
  US30:"DJI",US500:"SPX",NAS100:"NDX",VIX:"VIX",GER40:"DAX",UK100:"FTSE",JP225:"NI225",
  AUS200:"ASX",FRA40:"CAC40",HK50:"HSI",NIFTY50:"NIFTY",BANKNIFTY:"BANKNIFTY",SENSEX:"SENSEX"
};
function providerSymbol(symbol:string):string|null {
  if(FOREX.has(symbol))return symbol.slice(0,3)+"/"+symbol.slice(3);
  if(CRYPTO.has(symbol))return symbol.slice(0,-3)+"/USD";
  if(COMMODITIES[symbol])return COMMODITIES[symbol];
  if(INDICES[symbol])return INDICES[symbol];
  if(STOCKS.has(symbol))return symbol==="BRKB"?"BRK.B":symbol;
  return null;
}
function instrumentType(symbol:string){
  if(FOREX.has(symbol))return "Forex";
  if(CRYPTO.has(symbol))return "Digital Currency";
  if(COMMODITIES[symbol])return "Physical Currency";
  if(INDICES[symbol])return "Index";
  return "Common Stock";
}
function reverseMap(symbols:string[]){
  const map=new Map<string,string>();
  for(const symbol of symbols){
    const provider=providerSymbol(symbol);
    if(provider)map.set(provider.toUpperCase(),symbol);
  }
  return map;
}
function buildQuote(symbol:string,data:any){
  const price=Number(data.price);
  if(!Number.isFinite(price)||price<=0)return null;
  const bidN=Number(data.bid),askN=Number(data.ask);
  const hasBidAsk=Number.isFinite(bidN)&&bidN>0&&Number.isFinite(askN)&&askN>=bidN;
  const bid=hasBidAsk?bidN:null,ask=hasBidAsk?askN:null;
  const timestamp=Number(data.timestamp);
  if(!Number.isFinite(timestamp)||timestamp<=0)return null;
  const receivedAt=new Date().toISOString();
  return {
    symbol,mid:price,bid,ask,spread:hasBidAsk?ask!-bid!:null,
    source:"Twelve Data · live WebSocket tick",provider:"Twelve Data",data_quality:"live",
    currency:String(data.currency||"USD"),market_state:"OPEN",
    price_as_of:new Date(timestamp*1000).toISOString(),received_at:receivedAt,is_stale:false,
    execution_available:hasBidAsk,
    change_percent:null,day_high:null,day_low:null,
    volume:Number.isFinite(Number(data.day_volume))?Number(data.day_volume):null
  };
}

Deno.serve(async(req:Request)=>{
  const upgrade=(req.headers.get("upgrade")||"").toLowerCase();
  if(upgrade!=="websocket")return json({error:"WebSocket upgrade required."},426);

  const apiKey=Deno.env.get("TWELVE_DATA_API_KEY")||"";
  if(!apiKey)return json({error:"Twelve Data provider key is not configured in Supabase Edge Function secrets."},503);

  const sessionToken=new URL(req.url).searchParams.get("session")||"";
  if(sessionToken.length<32)return json({error:"A valid Zuperior session is required."},401);

  const supabaseUrl=Deno.env.get("SUPABASE_URL");
  const serviceRole=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!supabaseUrl||!serviceRole)return json({error:"Market stream service is not configured."},500);

  const db=createClient(supabaseUrl,serviceRole,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:session,error:sessionError}=await db.from("demo_sessions").select("account_id,expires_at")
    .eq("token_hash",await sha256(sessionToken)).maybeSingle();
  if(sessionError||!session||new Date(session.expires_at).getTime()<=Date.now()){
    return json({error:"Trading session is invalid or expired."},401);
  }

  const url=new URL(req.url);
  const requested=(url.searchParams.get("symbols")||"EURUSD,XAUUSD").split(",")
    .map(s=>s.trim().toUpperCase()).filter(Boolean);
  const symbols=[...new Set(requested)].filter(s=>providerSymbol(s)).slice(0,25);
  if(!symbols.length)return json({error:"No supported market symbols were requested."},400);

  const reverse=reverseMap(symbols);
  const subscription=symbols.map(symbol=>({
    symbol:providerSymbol(symbol)!,
    type:instrumentType(symbol)
  }));

  const {socket,response}=Deno.upgradeWebSocket(req);
  const upstreamUrl="wss://ws.twelvedata.com/v1/quotes/price?apikey="+encodeURIComponent(apiKey);
  let upstream:WebSocket|null=null;
  let closed=false;
  const lastWriteAt=new Map<string,number>();
  let finish!:()=>void;
  const finished=new Promise<void>(resolve=>{finish=resolve;});
  (globalThis as any).EdgeRuntime?.waitUntil?.(finished);

  const closeBoth=(code=1000,reason="closed")=>{
    if(closed)return;
    closed=true;
    try{if(upstream&&upstream.readyState<2)upstream.close(code,reason);}catch{}
    try{if(socket.readyState<2)socket.close(code,reason);}catch{}
    finish();
  };

  socket.onopen=()=>{
    socket.send(JSON.stringify({type:"connecting",provider:"Twelve Data",symbols}));
    try{
      upstream=new WebSocket(upstreamUrl);
      upstream.onopen=()=>{
        try{
          upstream?.send(JSON.stringify({action:"subscribe",params:{symbols:subscription}}));
          socket.send(JSON.stringify({type:"connected",provider:"Twelve Data",mode:"live_ticks",symbols}));
        }catch{closeBoth(1011,"provider subscription failed");}
      };
      upstream.onmessage=async(event)=>{
        if(closed||socket.readyState!==1)return;
        let message:any;
        try{message=JSON.parse(String(event.data));}catch{return;}
        if(message?.event==="price"){
          const symbol=reverse.get(String(message.symbol||"").toUpperCase());
          if(!symbol)return;
          const quote=buildQuote(symbol,message);
          if(!quote)return;
          try{socket.send(JSON.stringify({type:"quote",quote}));}catch{}
          const last=lastWriteAt.get(symbol)||0;
          const now=Date.now();
          if(now-last>=1000){
            lastWriteAt.set(symbol,now);
            const {error}=await db.from("demo_quote_cache").upsert({
              symbol:quote.symbol,mid:quote.mid,bid:quote.bid,ask:quote.ask,spread:quote.spread,
              source:quote.source,provider:quote.provider,data_quality:quote.data_quality,
              currency:quote.currency,market_state:quote.market_state,price_as_of:quote.price_as_of,
              received_at:quote.received_at,change_percent:quote.change_percent,
              day_high:quote.day_high,day_low:quote.day_low,volume:quote.volume
            },{onConflict:"symbol"});
            if(error){
              try{socket.send(JSON.stringify({type:"warning",message:"A tick arrived but could not be cached for order validation."}));}catch{}
            }
          }
        }else if(message?.event==="subscribe-status"){
          try{socket.send(JSON.stringify({type:"subscription",status:message.status||"ok",success:message.success||[],fails:message.fails||[]}));}catch{}
        }else if(message?.status==="error"||message?.event==="error"){
          try{socket.send(JSON.stringify({type:"provider_error",message:String(message.message||"Provider stream error")}));}catch{}
        }
      };
      upstream.onerror=()=>closeBoth(1011,"provider WebSocket error");
      upstream.onclose=()=>closeBoth(1011,"provider stream closed");
    }catch{
      closeBoth(1011,"unable to connect to provider");
    }
  };
  socket.onmessage=(event)=>{
    if(closed||!upstream||upstream.readyState!==1)return;
    try{
      const message=JSON.parse(String(event.data));
      if(message.action==="ping")upstream.send(JSON.stringify({action:"heartbeat"}));
    }catch{}
  };
  socket.onerror=()=>closeBoth(1011,"client WebSocket error");
  socket.onclose=()=>closeBoth(1000,"client disconnected");

  return response;
});
