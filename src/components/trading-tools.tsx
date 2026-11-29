"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Calculator, ShieldCheck } from "lucide-react";
const calcFmt=(value:number,d=2)=>Number(value).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});

const calculatorSpecs:Record<string,{label:string;contract:number;pip:number;quote:string;entry:string;exit:string}>={
  EURUSD:{label:"Euro / US Dollar",contract:100000,pip:.0001,quote:"USD",entry:"1.08000",exit:"1.08500"},
  GBPUSD:{label:"British Pound / US Dollar",contract:100000,pip:.0001,quote:"USD",entry:"1.27000",exit:"1.27500"},
  USDJPY:{label:"US Dollar / Japanese Yen",contract:100000,pip:.01,quote:"JPY",entry:"150.000",exit:"150.500"},
  XAUUSD:{label:"Gold / US Dollar",contract:100,pip:.01,quote:"USD",entry:"2650.00",exit:"2655.00"},
  XAGUSD:{label:"Silver / US Dollar",contract:5000,pip:.001,quote:"USD",entry:"31.000",exit:"31.500"},
  BTCUSD:{label:"Bitcoin / US Dollar",contract:1,pip:1,quote:"USD",entry:"90000",exit:"90500"},
  NAS100:{label:"Nasdaq 100 (indicative CFD)",contract:1,pip:.1,quote:"USD",entry:"20000.0",exit:"20050.0"},
};
export function TradingCalculators(){
  const [tab,setTab]=useState<"trade"|"risk">("trade");
  const [instrument,setInstrument]=useState("EURUSD");
  const [side,setSide]=useState<"BUY"|"SELL">("BUY");
  const [lots,setLots]=useState("0.10");
  const [entry,setEntry]=useState(calculatorSpecs.EURUSD.entry);
  const [exit,setExit]=useState(calculatorSpecs.EURUSD.exit);
  const [contract,setContract]=useState(String(calculatorSpecs.EURUSD.contract));
  const [pipSize,setPipSize]=useState(String(calculatorSpecs.EURUSD.pip));
  const [balance,setBalance]=useState("10000");
  const [risk,setRisk]=useState("1");
  const [distance,setDistance]=useState("50");
  const [pipValue,setPipValue]=useState("10");
  const [riskStep,setRiskStep]=useState("0.01");
  const spec=calculatorSpecs[instrument];
  const trade=useMemo(()=>{
    const size=Math.max(0,Number(contract)||0),volume=Math.max(0,Number(lots)||0),tick=Math.max(0,Number(pipSize)||0);
    const diff=(Number(exit)||0)-(Number(entry)||0);
    const direction=side==="BUY"?1:-1;
    const pips=tick>0?diff/tick*direction:0;
    const pipValuePerLot=size*tick;
    const pipValueForPosition=pipValuePerLot*volume;
    const pnl=diff*size*volume*direction;
    return {pips,pipValuePerLot,pipValueForPosition,pnl};
  },[lots,entry,exit,contract,pipSize,side]);
  const riskCalc=useMemo(()=>{
    const equity=Math.max(0,Number(balance)||0),pct=Math.max(0,Number(risk)||0),stop=Math.max(0,Number(distance)||0),perPip=Math.max(0,Number(pipValue)||0);
    const amount=equity*pct/100;
    const raw=stop>0&&perPip>0?amount/(stop*perPip):0;
    const step=Math.max(.01,Number(riskStep)||.01);
    const volume=Math.floor(raw/step)*step;
    const plannedRisk=volume*stop*perPip;
    return {amount,volume,plannedRisk,raw};
  },[balance,risk,distance,pipValue,riskStep]);
  const numberField=(label:string,value:string,set:(v:string)=>void,step="any")=><label className="calc-field">{label}<input type="number" step={step} value={value} onChange={e=>set(e.target.value)}/></label>;
  const selectInstrument=(value:string)=>{
    const next=calculatorSpecs[value];setInstrument(value);
    setContract(String(next.contract));setPipSize(String(next.pip));setEntry(next.entry);setExit(next.exit);
  };
  return <div className="calculator-suite">
    <div className="calculator-switch"><button className={tab==="trade"?"active":""} onClick={()=>setTab("trade")}><Calculator size={15}/> Trading calculator</button><button className={tab==="risk"?"active":""} onClick={()=>setTab("risk")}><ShieldCheck size={15}/> Risk calculator</button></div>
    {tab==="trade"?<div className="calculator-card">
      <div className="calculator-card-head"><div><span>01 / POSITION ESTIMATE</span><h3>Trading Calculator</h3><p>Estimate the price movement, pip value and P/L for a selected instrument and trade direction.</p></div><Calculator size={22}/></div>
      <div className="calculator-instrument-row"><label className="calc-field">INSTRUMENT<select value={instrument} onChange={e=>selectInstrument(e.target.value)}>{Object.entries(calculatorSpecs).map(([key,value])=><option key={key} value={key}>{key} · {value.label}</option>)}</select></label><div className="calculator-side-switch"><button className={side==="BUY"?"buy-selected":""} onClick={()=>setSide("BUY")}>BUY / LONG</button><button className={side==="SELL"?"sell-selected":""} onClick={()=>setSide("SELL")}>SELL / SHORT</button></div></div>
      <div className="calculator-form-grid">{numberField("Volume (lots)",lots,setLots,"0.01")}{numberField("Contract size",contract,setContract,"1")}{numberField("Entry price",entry,setEntry)}{numberField("Exit price",exit,setExit)}{numberField("Pip size",pipSize,setPipSize,"any")}</div>
      <div className="calculator-results"><div><span>PRICE MOVE</span><b className={trade.pips>=0?"profit":"loss"}>{trade.pips>=0?"+":""}{trade.pips.toFixed(1)} pips</b></div><div><span>PIP VALUE · {spec.quote} / LOT</span><b>{calcFmt(trade.pipValuePerLot,2)} {spec.quote}</b></div><div><span>PIP VALUE · POSITION</span><b>{calcFmt(trade.pipValueForPosition,2)} {spec.quote}</b></div><div className="result-primary"><span>ESTIMATED P/L · {spec.quote}</span><b className={trade.pnl>=0?"profit":"loss"}>{(trade.pnl>=0?"+":"")+calcFmt(trade.pnl,2)} {spec.quote}</b></div></div>
      <p className="calculator-disclaimer">Simplified calculation from contract size × lots × price movement. The quote currency is {spec.quote}. This estimate excludes spread, commission, swaps, slippage and account-currency conversion. Confirm instrument contract specifications with the relevant provider.</p>
    </div>:<div className="calculator-card">
      <div className="calculator-card-head"><div><span>02 / CAPITAL PROTECTION</span><h3>Risk Management Calculator</h3><p>Calculate a theoretical position size from account equity, risk percentage and stop distance.</p></div><ShieldCheck size={22}/></div>
      <div className="calculator-form-grid">{numberField("Account equity (USD)",balance,setBalance,"0.01")}{numberField("Risk per trade (%)",risk,setRisk,"0.1")}{numberField("Stop distance (pips)",distance,setDistance,"0.1")}{numberField("Pip value per standard lot (USD)",pipValue,setPipValue,"0.01")}{numberField("Volume step (lots)",riskStep,setRiskStep,"0.01")}</div>
      <div className="calculator-results"><div><span>RISK BUDGET</span><b>{"$"+riskCalc.amount.toFixed(2)}</b></div><div><span>RAW POSITION SIZE</span><b>{riskCalc.raw.toFixed(3)} lots</b></div><div><span>PLANNED RISK AFTER ROUNDING</span><b>{"$"+riskCalc.plannedRisk.toFixed(2)}</b></div><div className="result-primary"><span>THEORETICAL POSITION SIZE</span><b>{riskCalc.volume.toFixed(2)} lots</b></div></div>
      <p className="calculator-disclaimer">Pip value must be entered in your account currency (USD). Volume is rounded down to the selected lot step so the planned risk does not exceed the calculated risk budget. A stop loss cannot guarantee a fixed maximum loss.</p>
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
