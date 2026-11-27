"use client";
import { useState } from "react";

const questions = [
  {q:"Which of these is commonly used as an acid-base indicator?", options:["Litmus","Sand","Cooking oil"], answer:0, explain:"Litmus changes colour depending on whether a solution is acidic or alkaline."},
  {q:"A solution with pH 3 is best described as:", options:["Acidic","Neutral","Alkaline"], answer:0, explain:"Values below 7 are acidic in the usual aqueous pH scale."},
  {q:"What should you do before handling laboratory chemicals?", options:["Taste them","Read safety instructions and use protection","Mix everything together"], answer:1, explain:"Follow the teacher's instructions and appropriate safety procedures."}
];

export default function QuizPage(){
  const [answers,setAnswers]=useState<number[]>([]);
  const [submitted,setSubmitted]=useState(false);
  const score=questions.reduce((n,q,i)=>n+(answers[i]===q.answer?1:0),0);
  return <main className="container"><div className="eyebrow">Practice centre</div><h1>Quick chemistry check</h1><p className="muted">A short sample quiz to demonstrate practice and feedback.</p>
    {questions.map((q,i)=><section className="card" key={q.q}><h3>{i+1}. {q.q}</h3>{q.options.map((o,j)=><label key={o} style={{display:"block",padding:"8px 0"}}><input type="radio" name={`q${i}`} disabled={submitted} checked={answers[i]===j} onChange={()=>setAnswers(a=>{const n=[...a];n[i]=j;return n;})}/> {o}</label>)}{submitted&&<p className="muted">{answers[i]===q.answer?"Correct.":"Not quite."} {q.explain}</p>}</section>)}
    {!submitted?<button className="button" disabled={answers.length!==questions.length} onClick={()=>setSubmitted(true)}>Check answers</button>:<div className="card"><h2>Your score: {score}/{questions.length}</h2><button className="button secondary" onClick={()=>{setAnswers([]);setSubmitted(false)}}>Try again</button></div>}
  </main>;
}
