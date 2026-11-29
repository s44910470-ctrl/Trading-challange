"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Calculator, ShieldCheck } from "lucide-react";

export function TradingCalculators(){
  const [tab,setTab]=useState<"trade"|"risk">("trade");
  const [lots,setLots]=useState("0.10");
  const [entry,setEntry]=useState("1.08000");
  const [exit,setExit]=useState("1.08500");
  const [contract,setContract]=useState("100000");
  const [balance,setBalance]=useState("10000");
  const [risk,setRisk]=useState("1");
  const [distance,setDistance]=useState("50");
  const [pipValue,setPipValue]=useState("10");
  const trade=useMemo(()=>{
    const size=Math.max(0,Number(contract)||0),volume=Math.max(0,Number(lots)||0);
    const diff=(Number(exit)||0)-(Number(entry)||0);
    const pip=Number(entry)>=20?0.01:0.0001;
    const pips=diff/pip;
    const pipUsd=size*volume*pip;
    return {pips,pipUsd,pnl:pips*pipUsd};
  },[lots,entry,exit,contract]);
  const riskCalc=useMemo(()=>{
    const equity=Math.max(0,Number(balance)||0),pct=Math.max(0,Number(risk)||0),stop=Math.max(0,Number(distance)||0),perPip=Math.max(0,Number(pipValue)||0);
    const amount=equity*pct/100;
    const volume=stop>0&&perPip>0?amount/(stop*perPip):0;
    return {amount,volume,notionalRisk:stop*perPip*volume};
  },[balance,risk,distance,pipValue]);
  const numberField=(label:string,value:string,set:(v:string)=>void,step="any")=><label className="calc-field">{label}<input type="number" step={step} value={value} onChange={e=>set(e.target.value)}/></label>;
  return <div className="calculator-suite">
    <div className="calculator-switch"><button className={tab==="trade"?"active":""} onClick={()=>setTab("trade")}><Calculator size={15}/> Trading calculator</button><button className={tab==="risk"?"active":""} onClick={()=>setTab("risk")}><ShieldCheck size={15}/> Risk calculator</button></div>
    {tab==="trade"?<div className="calculator-card">
      <div className="calculator-card-head"><div><span>01 / POSITION ESTIMATE</span><h3>Trading Calculator</h3><p>Estimate pip value and potential profit/loss from a price move.</p></div><Calculator size={22}/></div>
      <div className="calculator-form-grid">{numberField("Volume (lots)",lots,setLots,"0.01")}{numberField("Contract size",contract,setContract,"1")}{numberField("Entry price",entry,setEntry)}{numberField("Exit price",exit,setExit)}</div>
      <div className="calculator-results"><div><span>PRICE MOVE</span><b>{trade.pips>=0?"+":""}{trade.pips.toFixed(1)} pips</b></div><div><span>PIP VALUE / LOT</span><b>{"$"+(Number(contract)*0.0001).toFixed(2)}</b></div><div className="result-primary"><span>ESTIMATED P/L · USD FOR USD-QUOTED PAIRS</span><b className={trade.pnl>=0?"profit":"loss"}>{(trade.pnl>=0?"+$":"-$")+Math.abs(trade.pnl).toFixed(2)}</b></div></div>
      <p className="calculator-disclaimer">Estimate only. Uses a simplified pip model and does not include spread, commission, swaps or conversion fees. For JPY and cross-currency instruments, results are expressed in the quote currency unless converted separately.</p>
    </div>:<div className="calculator-card">
      <div className="calculator-card-head"><div><span>02 / CAPITAL PROTECTION</span><h3>Risk Management Calculator</h3><p>Calculate a theoretical lot size from equity, risk percentage and stop distance.</p></div><ShieldCheck size={22}/></div>
      <div className="calculator-form-grid">{numberField("Account equity (USD)",balance,setBalance,"0.01")}{numberField("Risk per trade (%)",risk,setRisk,"0.1")}{numberField("Stop distance (pips)",distance,setDistance,"0.1")}{numberField("Pip value per standard lot (USD)",pipValue,setPipValue,"0.01")}</div>
      <div className="calculator-results"><div><span>RISK AMOUNT</span><b>{"$"+riskCalc.amount.toFixed(2)}</b></div><div><span>STOP DISTANCE</span><b>{Number(distance||0).toFixed(1)} pips</b></div><div className="result-primary"><span>THEORETICAL POSITION SIZE</span><b>{riskCalc.volume.toFixed(2)} lots</b></div></div>
      <p className="calculator-disclaimer">This is a mathematical estimate, not a trading recommendation. Actual lot sizes depend on instrument contract specifications, quote currency conversion, leverage and broker margin rules.</p>
    </div>}
  </div>;
}

export function EconomicCalendarWidget(){
  const host=useRef<HTMLDivElement|null>(null);
  useEffect(()=>{
    const target=host.current;
    if(!target)return;
    target.replaceChildren();
    const box=document.createElement("div");
    box.className="tradingview-widget-container";
    box.style.width="100%";
    const inner=document.createElement("div");
    inner.className="tradingview-widget-container__widget";
    inner.style.width="100%";
    inner.style.minHeight="650px";
    const credit=document.createElement("div");
    credit.className="tradingview-widget-copyright";
    const anchor=document.createElement("a");
    anchor.href="https://www.tradingview.com/economic-calendar/";
    anchor.target="_blank";anchor.rel="noreferrer";
    anchor.textContent="Economic Calendar by TradingView";
    credit.appendChild(anchor);
    const script=document.createElement("script");
    script.src="https://s3.tradingview.com/external-embedding/embed-widget-events.js";
    script.async=true;
    script.type="text/javascript";
    script.text=JSON.stringify({
      colorTheme:"dark",isTransparent:true,locale:"en",
      countryFilter:"us,ca,eu,ch,gb,au,cn,nz,jp,in",
      importanceFilter:"0,1",width:"100%",height:"650"
    });
    box.append(inner,credit,script);
    target.appendChild(box);
    return ()=>{target.replaceChildren();};
  },[]);
  return <div className="economic-widget-frame">
    <div className="economic-widget-toolbar"><span>ECONOMIC EVENTS</span><span>Provided by TradingView</span></div>
    <div className="economic-widget-container" ref={host}>
      <div className="economic-widget-placeholder">Loading the TradingView economic calendar…</div>
    </div>
  </div>;
}
