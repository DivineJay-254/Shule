import Link from "next/link";
import { lessons } from "@/lib/demo-data";

export default function LearnPage() {
  return <main className="container">
    <div className="eyebrow">Learning library</div><h1>Choose what to learn next.</h1>
    <p className="muted">Sample activities only. Full curriculum mapping and reviewed content will be added with educator partners.</p>
    <div className="card">
      {lessons.map(l=><div className="lesson" key={l.id}><div><span className="tag">{l.curriculum} · {l.subject}</span><h3>{l.title}</h3><p className="muted">{l.gradeLabel} · {l.durationMinutes} min</p></div><Link className="button secondary" href={l.id==="science-01"?"/labs":"/quiz"}>Open lesson</Link></div>)}
    </div>
  </main>;
}
