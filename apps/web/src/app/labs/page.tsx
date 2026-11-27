"use client";
import { useState } from "react";

const samples = [
  {name:"Lemon juice (illustrative)",kind:"acid",colour:"#e7c94a",note:"An acidic household liquid. In this model the indicator is shown as red/orange."},
  {name:"Water (illustrative)",kind:"neutral",colour:"#8c9fa9",note:"Pure water is approximately neutral at room temperature."},
  {name:"Baking soda solution (illustrative)",kind:"base",colour:"#4b8acb",note:"A mild alkaline solution. In this model the indicator is shown as blue."}
];

export default function LabsPage(){
  const [choice,setChoice]=useState(0);
  const [observations,setObservations]=useState("");
  const [saved,setSaved]=useState(false);
  const s=samples[choice];
  return <main className="container">
    <div className="eyebrow">Virtual science laboratory · Chemistry</div><h1>Explore acids, bases and indicators.</h1>
    <p className="muted">Learning simulation: choose a sample and observe the illustrative indicator response. These are simplified teaching visuals, not measured experimental data.</p>
    <div className="grid" style={{gridTemplateColumns:"minmax(0,1.2fr) minmax(260px,.8fr)"}}>
      <section className="lab-stage">
        <h2>Experiment bench</h2><p className="muted">Select a sample to add it to the virtual beaker.</p>
        <div className="beaker"><div className="liquid" style={{background:s.colour}}/></div>
        <div style={{textAlign:"center"}}><strong>{s.name}</strong><p className="muted">{s.kind==="acid"?"Acidic response":s.kind==="base"?"Alkaline response":"Neutral response"}</p></div>
        <div className="controls">{samples.map((x,i)=><button key={x.kind} className={`button ${choice===i?"":"secondary"}`} onClick={()=>{setChoice(i);setSaved(false)}}>{x.name.split(" ")[0]}</button>)}</div>
      </section>
      <section className="card"><span className="tag">Observe & explain</span><h2>What happened?</h2><p>{s.note}</p><label htmlFor="obs"><strong>Record your observation</strong></label><textarea id="obs" className="field" rows={5} value={observations} onChange={e=>{setObservations(e.target.value);setSaved(false)}} placeholder="Describe the colour you observed and what it may mean."/><button className="button" onClick={()=>{localStorage.setItem("shule-lab-observation",observations);setSaved(true)}}>Save observation on this device</button>{saved&&<p className="muted">Saved locally on this device. It has not been synced to a teacher account.</p>}</section>
    </div>
    <div className="notice">Safety: this is a computer simulation. Do not use it as instructions to mix real substances. A qualified teacher must review any physical experiment and its safety procedure.</div>
  </main>;
}
