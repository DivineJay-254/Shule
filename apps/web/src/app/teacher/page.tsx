import Link from "next/link";
export default function TeacherPage(){
  return <main className="container"><div className="eyebrow">Teacher workspace · starter</div><h1>Support learning, one class at a time.</h1><p className="muted">This is a layout prototype. Secure class membership, assignment workflows and learner records must be connected before use.</p>
    <div className="grid"><div className="card"><div className="stat">—</div><p className="muted">Assigned learners</p></div><div className="card"><div className="stat">—</div><p className="muted">Active assignments</p></div><div className="card"><div className="stat">—</div><p className="muted">Class progress</p></div></div>
    <div className="card"><h2>Teacher tools planned</h2><ul><li>Create and manage classes</li><li>Share reviewed lessons and simulations</li><li>Set assignments and practice activities</li><li>Review learner submissions and provide feedback</li><li>View class-level learning analytics</li></ul><Link href="/labs" className="button secondary">Preview a lab activity</Link></div>
  </main>;
}
