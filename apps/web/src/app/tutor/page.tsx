"use client";
import { useState } from "react";

export default function TutorPage(){
  const [question,setQuestion]=useState("");
  const [answer,setAnswer]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function ask(){
    setBusy(true);setError("");setAnswer("");
    try{
      const res=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,subject:"Science",curriculum:"8-4-4"})});
      const data=await res.json();
      if(!res.ok) throw new Error(data.error||"Tutor is not available.");
      setAnswer(data.answer);
    }catch(e){setError(e instanceof Error?e.message:"Something went wrong.");}
    finally{setBusy(false);}
  }
  return <main className="container"><div className="eyebrow">AI learning assistant</div><h1>Ask. Understand. Try it yourself.</h1><p className="muted">The tutor connects through a secure server route. It needs a configured AI provider and approved curriculum sources before learner release.</p>
    <div className="card"><label htmlFor="question"><strong>What are you learning about?</strong></label><textarea id="question" className="field" rows={4} value={question} onChange={e=>setQuestion(e.target.value)} placeholder="For example: Why does litmus paper change colour?"/><button className="button" disabled={!question.trim()||busy} onClick={ask}>{busy?"Thinking…":"Ask Shule"}</button>{error&&<p className="notice">{error}</p>}{answer&&<div style={{marginTop:20}}><h3>Explanation</h3><p style={{whiteSpace:"pre-wrap",lineHeight:1.7}}>{answer}</p><p className="muted">Check important answers with your teacher and approved learning materials.</p></div>}</div>
  </main>;
}
