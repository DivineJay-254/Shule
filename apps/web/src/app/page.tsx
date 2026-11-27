import Link from "next/link";
import { lessons } from "@/lib/demo-data";

export default function Home() {
  return <main className="container">
    <section className="hero">
      <div><div className="eyebrow">Your learning space</div><h1>Curiosity should never run out of resources.</h1>
        <p>Learn at your pace, practise what you understand and explore science through interactive simulations—even when access to physical learning resources is limited.</p>
        <Link className="button" href="/learn">Open my learning space</Link>
      </div>
      <div className="card" style={{minWidth:220}}><div className="tag">Shule pathways</div><h2>CBC + 8-4-4</h2><p className="muted">Primary and secondary learning, with KCSE revision support.</p></div>
    </section>
    <div className="grid">
      <div className="card"><div className="eyebrow">01 · Learn</div><h3>Lessons that make sense</h3><p className="muted">Organised learning resources and clear explanations.</p></div>
      <div className="card"><div className="eyebrow">02 · Practise</div><h3>Build real understanding</h3><p className="muted">Quizzes, feedback and revision activities.</p></div>
      <div className="card"><div className="eyebrow">03 · Explore</div><h3>Science beyond the classroom</h3><p className="muted">Interactive simulated experiments and observations.</p></div>
    </div>
    <div className="section-head"><div><div className="eyebrow">Start exploring</div><h2>Learning activities</h2></div><Link href="/learn" className="muted">View library →</Link></div>
    <div className="card">{lessons.map(l=><div className="lesson" key={l.id}><div><span className="tag">{l.subject}</span><h3>{l.title}</h3><p className="muted">{l.gradeLabel} · {l.durationMinutes} minutes</p></div><Link className="button secondary" href={l.id==="science-01"?"/labs":"/learn"}>Explore</Link></div>)}</div>
  </main>;
}
