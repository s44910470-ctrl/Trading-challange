const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const runId = process.env.GITHUB_RUN_ID || "local";
if (!base.startsWith("https://") || !key) {
  throw new Error("Supabase URL/publishable key are required for the demo smoke test.");
}
const token = "github-demo-smoke-" + runId + "-" + crypto.randomUUID() + crypto.randomUUID();
const endpoint = base + "/functions/v1/zuperior-terminal";
async function call(action, payload = {}) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": key,
      "x-demo-token": token
    },
    body: JSON.stringify({ action, ...payload })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(action + " failed (" + response.status + "): " + (data.error || "unknown error"));
  return data;
}

const state = await call("state", { symbols: ["EURUSD", "XAUUSD"] });
if (Math.abs(Number(state.account?.balance) - 10000) > 0.001) throw new Error("New demo account did not start at $10,000.");
if (!Array.isArray(state.instruments) || state.instruments.length < 100) throw new Error("Demo instrument catalogue is missing.");
if (!state.instruments.some(x => x.symbol === "XAUUSD")) throw new Error("XAUUSD is missing from the demo catalogue.");
console.log("PASS: demo session, $10,000 account, and " + state.instruments.length + " instruments.");

const quote = (state.quotes || []).find(q => ["BTCUSD", "XAUUSD", "EURUSD"].includes(q.symbol) && !q.is_stale && Number(q.ask) > Number(q.bid));
if (!quote) {
  console.warn("WARN: no fresh executable BTCUSD/XAUUSD/EURUSD quote was returned; order/close test skipped.");
  process.exit(0);
}
const placed = await call("order", {
  symbol: quote.symbol,
  side: "BUY",
  order_type: "MARKET",
  lots: 0.01,
  stop_loss: null,
  take_profit: null
});
if (!placed.order?.id || placed.order.status !== "open") throw new Error("Market demo order was not created.");
console.log("PASS: market order opened for " + quote.symbol + " at " + placed.order.entry_price + ".");

const closed = await call("close_order", { order_id: placed.order.id });
if (!closed.ok || !(closed.state?.closed || []).some(x => x.id === placed.order.id)) {
  throw new Error("Demo close operation was not reflected in the closed history.");
}
console.log("PASS: market order closed and recorded in demo history.");

const pending = await call("order", {
  symbol: quote.symbol,
  side: "BUY",
  order_type: "STOP",
  lots: 0.01,
  trigger_price: Number(quote.ask) * 1.02
});
if (pending.order?.status !== "pending") throw new Error("Pending stop order was not created.");
const cancelled = await call("cancel_order", { order_id: pending.order.id });
if ((cancelled.state?.orders || []).some(x => x.id === pending.order.id)) throw new Error("Cancelled pending order still appears as active.");
console.log("PASS: pending order created and cancelled.");

const alert = await call("create_alert", {
  symbol: quote.symbol,
  condition: "ABOVE",
  target_price: Number(quote.ask) * 1.5
});
if (!alert.alert?.id || !(alert.state?.alerts || []).some(x => x.id === alert.alert.id && x.status === "active")) {
  throw new Error("Price alert was not created.");
}
const cancelledAlert = await call("cancel_alert", { alert_id: alert.alert.id });
if (!(cancelledAlert.state?.alerts || []).some(x => x.id === alert.alert.id && x.status === "cancelled")) {
  throw new Error("Price alert could not be cancelled.");
}
console.log("PASS: price alert created and cancelled.");

await call("kill_switch", { paused: true });
const blocked = await fetch(endpoint, {
  method: "POST",
  headers: {"Content-Type":"application/json","apikey":key,"x-demo-token":token},
  body: JSON.stringify({action:"order",symbol:quote.symbol,side:"BUY",order_type:"MARKET",lots:0.01})
});
if (blocked.status !== 423) throw new Error("Kill Switch did not block new orders (expected 423, received " + blocked.status + ").");
await call("kill_switch", { paused: false });
console.log("PASS: Kill Switch blocks new orders and can be released.");
