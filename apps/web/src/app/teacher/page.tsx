"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  EXPERIMENTS_CATALOG,
  KCSE_PAST_PRACTICALS,
  SHULE_LANGUAGES,
  TEACHER_QUIZ_SEED,
  type KcsePaperCode,
  type ShuleLanguage,
} from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";
import {
  AlertTriangle,
  ArrowUp,
  BarChart2,
  BookOpen,
  Check,
  CheckSquare,
  FlaskConical,
  Globe,
  GraduationCap,
  Home,
  MessageSquare,
} from "lucide-react";

type TeacherTab = "dashboard" | "quizzes" | "materials" | "labs" | "insights" | "messages";

export default function TeacherPage() {
  const {
    activeAccount,
    accounts,
    allStudentReports,
    leaderboard,
    assignments,
    createAssignment,
    reasoningGaps,
    teacherQuizSent,
    setTeacherQuizSent,
    lastQuizResult,
    language,
    setLanguage,
    t,
  } = useShuleStore();

  const [tab, setTab] = useState<TeacherTab>("quizzes");
  const [selectedExpId, setSelectedExpId] = useState<string>("bio-31");
  const [paperCode, setPaperCode] = useState<"" | KcsePaperCode>("231/3");
  const [dueLabel, setDueLabel] = useState<string>("Term 2 · Week 7");
  const [instructions, setInstructions] = useState<string>(
    "Test samples for starch, reducing sugar, protein and fat, record Trial 1–3, and complete post-lab reasoning."
  );
  const [assignMsg, setAssignMsg] = useState<string>("");

  const studentAccounts = accounts.filter((a) => a.role === "student");

  function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    const exp = EXPERIMENTS_CATALOG.find((x) => x.id === selectedExpId);
    if (!exp) return;
    createAssignment({
      experimentId: exp.id,
      experimentCode: exp.code,
      title: exp.title,
      paperCode: paperCode || undefined,
      dueLabel,
      instructions,
    });
    setAssignMsg(`Assigned ${exp.code} (${exp.title}) to S.2 East.`);
  }

  const quizDoneCount = teacherQuizSent ? TEACHER_QUIZ_SEED.doneCount : 0;
  const quizAverage = teacherQuizSent ? `${TEACHER_QUIZ_SEED.classAverage}%` : "—";
  const maxBar = Math.max(...TEACHER_QUIZ_SEED.scoreDistribution, 1);

  return (
    <div className="teacher-shell">
      {/* Left Sidebar (Screenshots 7–9) */}
      <aside className="teacher-sidebar">
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              padding: "6px 8px 18px",
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                background: "var(--emerald)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <GraduationCap size={20} color="#ffffff" />
            </div>
            <div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: "0.96rem",
                  lineHeight: 1.15,
                  color: "var(--ink)",
                }}
              >
                {t.schoolName}
              </div>
              <div style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--emerald)" }}>
                {t.schoolSystem}
              </div>
            </div>
          </div>

          <nav aria-label="Teacher sections" style={{ display: "grid", gap: 4 }}>
            {(
              [
                ["dashboard", t.teacherDashboard, Home],
                ["quizzes", t.teacherQuizzes, CheckSquare],
                ["materials", t.teacherMaterials, BookOpen],
                ["labs", t.teacherLabs, FlaskConical],
                ["insights", t.teacherInsights, BarChart2],
                ["messages", t.teacherMessages, MessageSquare],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                className={`teacher-nav-item ${tab === key ? "active" : ""}`}
                onClick={() => setTab(key)}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div
          style={{
            borderTop: "1px solid var(--line)",
            paddingTop: 14,
            display: "grid",
            gap: 6,
            fontSize: "0.8rem",
          }}
        >
          <div style={{ padding: "0 4px 6px", display: "grid", gap: 6 }}>
            <label
              htmlFor="teacher-language-select"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.74rem",
                fontWeight: 700,
                color: "var(--muted)",
              }}
            >
              <Globe size={13} color="#136d47" />
              <span>{t.languageTitle}</span>
            </label>
            <select
              id="teacher-language-select"
              aria-label={t.languageTitle}
              className="field"
              value={language}
              onChange={(e) => setLanguage(e.target.value as ShuleLanguage)}
              style={{ padding: "7px 10px", fontSize: "0.8rem", fontWeight: 600 }}
            >
              {SHULE_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>
          <div style={{ color: "var(--muted)", padding: "0 8px" }}>
            Signed in: <strong style={{ color: "var(--ink)" }}>{activeAccount.displayName}</strong>
          </div>
          <Link href="/" className="teacher-nav-item" style={{ padding: "8px 10px", fontSize: "0.82rem" }}>
            {t.navLearning}
          </Link>
          <Link href="/parent" className="teacher-nav-item" style={{ padding: "8px 10px", fontSize: "0.82rem" }}>
            {t.parentViewTitle}
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="teacher-main">
        {/* QUIZZES TAB (Exact Screenshots 7–9) */}
        {tab === "quizzes" && (
          <div style={{ display: "grid", gap: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 14,
                flexWrap: "wrap",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "var(--muted)",
                    marginBottom: 4,
                  }}
                >
                  BIOLOGY · S.2 EAST
                </div>
                <h1 style={{ fontSize: "1.6rem" }}>{TEACHER_QUIZ_SEED.title}</h1>
              </div>

              <button
                type="button"
                onClick={() => setTeacherQuizSent(!teacherQuizSent)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 18px",
                  borderRadius: 999,
                  border: 0,
                  background: "var(--emerald)",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "0.88rem",
                  cursor: "pointer",
                }}
              >
                {teacherQuizSent ? <Check size={16} /> : <ArrowUp size={16} />}
                <span>{teacherQuizSent ? t.sentToClass : t.sendToClass}</span>
              </button>
            </div>

            {/* 3 KPI Cards */}
            <div className="grid-3">
              <div className="surface" style={{ padding: "16px 18px" }}>
                <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{t.doneLabel}</div>
                <div style={{ marginTop: 6, display: "flex", alignItems: "baseline", gap: 4 }}>
                  <span
                    className="mono"
                    style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--ink)" }}
                  >
                    {quizDoneCount}
                  </span>
                  <span className="mono" style={{ fontSize: "0.95rem", color: "var(--muted)" }}>
                    / {TEACHER_QUIZ_SEED.totalStudents}
                  </span>
                </div>
              </div>

              <div className="surface" style={{ padding: "16px 18px" }}>
                <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{t.classAvgLabel}</div>
                <div
                  className="mono"
                  style={{
                    fontSize: "1.85rem",
                    fontWeight: 800,
                    color: "var(--ink)",
                    marginTop: 6,
                  }}
                >
                  {quizAverage}
                </div>
              </div>

              <div className="surface" style={{ padding: "16px 18px" }}>
                <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{t.markedByLabel}</div>
                <div
                  style={{
                    fontSize: "1.08rem",
                    fontWeight: 800,
                    color: "var(--emerald)",
                    marginTop: 8,
                    lineHeight: 1.25,
                    whiteSpace: "pre-line",
                  }}
                >
                  {t.shuleInstantly}
                </div>
              </div>
            </div>

            {/* Scores Histogram Card (Screenshots 7–9) */}
            <section className="surface" style={{ padding: "18px 20px", display: "grid", gap: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 style={{ fontSize: "1.02rem" }}>{t.scoresLabel}</h2>
                <span className="mono" style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                  0–100%
                </span>
              </div>

              <div
                style={{
                  height: 150,
                  display: "grid",
                  gridTemplateColumns: "repeat(10, minmax(0, 1fr))",
                  gap: 10,
                  alignItems: "end",
                  paddingTop: 12,
                }}
              >
                {TEACHER_QUIZ_SEED.scoreDistribution.map((count, idx) => {
                  const heightPct = teacherQuizSent ? Math.max(12, Math.round((count / maxBar) * 100)) : 2;
                  return (
                    <div
                      key={idx}
                      style={{
                        height: `${heightPct}%`,
                        borderRadius: "7px 7px 2px 2px",
                        background: teacherQuizSent ? "#2a9d6f" : "#d8e5de",
                        transition: "height 220ms ease, background-color 220ms ease",
                      }}
                      title={
                        teacherQuizSent
                          ? `${idx * 10}–${idx * 10 + 10}%: ${count} students`
                          : "Quiz not yet sent"
                      }
                    />
                  );
                })}
              </div>

              {teacherQuizSent && (
                <div
                  style={{
                    background: "var(--amber-bg)",
                    borderRadius: 10,
                    padding: "11px 14px",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: "0.86rem",
                    fontWeight: 600,
                    color: "var(--ink)",
                  }}
                >
                  <AlertTriangle size={16} color="#b86b11" />
                  <span>Shared weak spot: {TEACHER_QUIZ_SEED.weakSpot}</span>
                </div>
              )}
            </section>
          </div>
        )}

        {/* DASHBOARD TAB */}
        {tab === "dashboard" && (
          <div style={{ display: "grid", gap: 18 }}>
            <div>
              <div className="meta-line" style={{ marginBottom: 4 }}>
                <span>RIDGEVIEW HIGH · S.2 EAST</span>
              </div>
              <h1>School overview</h1>
            </div>

            <div className="grid-3">
              <div className="surface">
                <div className="muted" style={{ fontSize: "0.8rem" }}>Active student accounts</div>
                <div className="mono" style={{ fontSize: "1.8rem", fontWeight: 800, marginTop: 4 }}>
                  {studentAccounts.length}
                </div>
              </div>
              <div className="surface">
                <div className="muted" style={{ fontSize: "0.8rem" }}>Assigned practicals</div>
                <div className="mono" style={{ fontSize: "1.8rem", fontWeight: 800, marginTop: 4 }}>
                  {assignments.length}
                </div>
              </div>
              <div className="surface">
                <div className="muted" style={{ fontSize: "0.8rem" }}>Submitted lab reports</div>
                <div className="mono" style={{ fontSize: "1.8rem", fontWeight: 800, marginTop: 4 }}>
                  {allStudentReports.length}
                </div>
              </div>
            </div>

            <section className="surface">
              <h2 style={{ marginBottom: 10 }}>Latest synced student activity</h2>
              <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
                {lastQuizResult
                  ? `Amani Okello scored ${lastQuizResult.scorePercent}% on ${lastQuizResult.title} (${lastQuizResult.subject}, ${lastQuizResult.markedAt}).`
                  : "Waiting for latest student assessment sync."}
              </p>
            </section>

            <section className="surface" style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <h2 style={{ margin: 0 }}>{t.commonGapsTitle}</h2>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setTab("insights")}
                >
                  Open Insights →
                </button>
              </div>
              <div
                style={{
                  background: "var(--amber-bg)",
                  borderRadius: 10,
                  padding: "10px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: "0.84rem",
                  fontWeight: 600,
                }}
              >
                <AlertTriangle size={15} color="#b86b11" />
                <span>{TEACHER_QUIZ_SEED.weakSpot}</span>
              </div>
              {reasoningGaps.slice(0, 3).map((gap) => (
                <div
                  key={`${gap.experimentCode}-${gap.topic}`}
                  className="surface-subtle"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}
                >
                  <div>
                    <span className="mono" style={{ fontWeight: 700, color: "var(--emerald)", fontSize: "0.78rem" }}>
                      {gap.experimentCode}
                    </span>
                    <div style={{ fontSize: "0.84rem", fontWeight: 600 }}>{gap.topic}</div>
                  </div>
                  <span className="mono status-warning" style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                    {gap.missCount} report(s)
                  </span>
                </div>
              ))}
            </section>
          </div>
        )}

        {/* MATERIALS TAB */}
        {tab === "materials" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div>
              <div className="meta-line" style={{ marginBottom: 4 }}>
                <span>KICD CBC &amp; KNEC KCSE</span>
              </div>
              <h1>Class Materials &amp; Past Practicals</h1>
            </div>
            <div className="grid-2">
              {KCSE_PAST_PRACTICALS.map((p) => (
                <article key={p.id} className="surface" style={{ display: "grid", gap: 8 }}>
                  <div className="meta-line">
                    <span className="mono" style={{ fontWeight: 700, color: "var(--emerald)" }}>
                      {p.subject} {p.paperCode}
                    </span>
                    <span>·</span>
                    <span>{p.strand}</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p className="muted" style={{ margin: 0, fontSize: "0.84rem" }}>
                    {p.prompt}
                  </p>
                  <Link href={`/labs?exp=${p.linkedExperimentId}&kcse=${p.id}`} className="btn btn-secondary btn-sm">
                    Preview practical
                  </Link>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* LABS TAB (Practical Assignment Publisher & Trial Visibility) */}
        {tab === "labs" && (
          <div style={{ display: "grid", gap: 18 }}>
            <div>
              <div className="meta-line" style={{ marginBottom: 4 }}>
                <span>93 VIRTUAL PRACTICALS</span>
              </div>
              <h1>Practical Assignments &amp; Trial Visibility</h1>
            </div>

            <section className="surface">
              <h2 style={{ marginBottom: 10 }}>Assign Practical to Class</h2>
              <form onSubmit={handleAssign} style={{ display: "grid", gap: 10 }}>
                <div>
                  <label htmlFor="assign-exp" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: 4 }}>
                    Select Practical (93 Labs)
                  </label>
                  <select
                    id="assign-exp"
                    className="field"
                    value={selectedExpId}
                    onChange={(e) => setSelectedExpId(e.target.value)}
                  >
                    {EXPERIMENTS_CATALOG.map((exp) => (
                      <option key={exp.id} value={exp.id}>
                        {exp.code} · {exp.title} ({exp.examPaperRef})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid-2" style={{ gap: 10 }}>
                  <div>
                    <label htmlFor="assign-paper" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: 4 }}>
                      KCSE Paper Tag
                    </label>
                    <select
                      id="assign-paper"
                      className="field"
                      value={paperCode}
                      onChange={(e) => setPaperCode(e.target.value as "" | KcsePaperCode)}
                    >
                      <option value="">CBC / General Practical</option>
                      <option value="233/3">KCSE Chemistry 233/3</option>
                      <option value="232/3">KCSE Physics 232/3</option>
                      <option value="231/3">KCSE Biology 231/3</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="assign-due" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: 4 }}>
                      Due Window
                    </label>
                    <input
                      id="assign-due"
                      className="field"
                      value={dueLabel}
                      onChange={(e) => setDueLabel(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="assign-notes" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: 4 }}>
                    Practical Instructions
                  </label>
                  <textarea
                    id="assign-notes"
                    className="field"
                    rows={2}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Publish Practical Assignment
                  </button>
                  {assignMsg && (
                    <span style={{ fontSize: "0.84rem", color: "var(--emerald)", fontWeight: 600 }}>
                      {assignMsg}
                    </span>
                  )}
                </div>
              </form>
            </section>

            <section className="surface">
              <h2 style={{ marginBottom: 12 }}>Assignment Trial Completion Visibility</h2>
              <div className="table-wrap">
                <table className="lab-table">
                  <thead>
                    <tr>
                      <th>Assignment</th>
                      <th>Due</th>
                      {studentAccounts.map((st) => (
                        <th key={st.id}>
                          {st.displayName.split(" ")[0]} ({st.gradeLabel})
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <div className="mono" style={{ fontSize: "0.78rem", color: "var(--emerald)", fontWeight: 700 }}>
                            {a.experimentCode} {a.paperCode ? `· ${a.paperCode}` : ""}
                          </div>
                          <div style={{ fontWeight: 600 }}>{a.title}</div>
                        </td>
                        <td style={{ whiteSpace: "nowrap" }}>{a.dueLabel}</td>
                        {studentAccounts.map((st) => {
                          const rep = st.reports.find((r) => r.experimentId === a.experimentId);
                          if (!rep) {
                            return (
                              <td key={st.id} className="muted">
                                Pending (0 trials)
                              </td>
                            );
                          }
                          return (
                            <td key={st.id}>
                              <div className="status-nominal" style={{ fontWeight: 600, fontSize: "0.82rem" }}>
                                ● {rep.summary.validTrials}/{rep.summary.totalTrials} valid trials
                              </div>
                              <div className="muted" style={{ fontSize: "0.78rem" }}>
                                Reasoning {rep.reasoningScore}/{rep.reasoningTotal} ·{" "}
                                {rep.feedback?.overallGrade ?? "Logged"}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="surface">
              <h2 style={{ marginBottom: 12 }}>Recent Multi-Trial Lab Submissions</h2>
              <div className="table-wrap">
                <table className="lab-table">
                  <thead>
                    <tr>
                      <th>Learner</th>
                      <th>Experiment</th>
                      <th>Valid / Total</th>
                      <th>Clean Avg</th>
                      <th>Reasoning</th>
                      <th>KCSE Check</th>
                      <th>Sync</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allStudentReports.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="muted">
                          No student lab reports submitted yet.
                        </td>
                      </tr>
                    ) : (
                      allStudentReports.map((rep) => (
                        <tr key={rep.id}>
                          <td style={{ fontWeight: 600 }}>{rep.learnerName}</td>
                          <td>
                            <span className="mono" style={{ color: "var(--emerald)", fontWeight: 700 }}>
                              {rep.experimentCode}
                            </span>{" "}
                            {rep.experimentTitle}
                          </td>
                          <td className="mono">
                            {rep.summary.validTrials}/{rep.summary.totalTrials} ({rep.summary.anomalousTrials} anom.)
                          </td>
                          <td className="mono">{rep.summary.cleanAverage ?? "—"}</td>
                          <td className="mono">
                            {rep.reasoningScore}/{rep.reasoningTotal}
                          </td>
                          <td style={{ fontWeight: 600 }}>
                            {rep.feedback?.overallGrade ?? `${rep.safetyIncidentsCount} hazards`}
                          </td>
                          <td>
                            <span className={rep.synced ? "status-nominal" : "status-warning"} style={{ fontSize: "0.78rem", whiteSpace: "nowrap" }}>
                              {rep.synced ? t.syncedBadge : t.queuedBadge}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* INSIGHTS TAB */}
        {tab === "insights" && (
          <div style={{ display: "grid", gap: 18 }}>
            <div>
              <div className="meta-line" style={{ marginBottom: 4 }}>
                <span>DIAGNOSTIC INSIGHTS</span>
              </div>
              <h1>Common Reasoning Gaps &amp; Class Ranks</h1>
            </div>

            <section className="surface" style={{ display: "grid", gap: 10 }}>
              <h2 style={{ marginBottom: 2 }}>Shared Weak Spots to Reteach</h2>
              <div
                style={{
                  background: "var(--amber-bg)",
                  borderRadius: 10,
                  padding: "11px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: "0.86rem",
                  fontWeight: 600,
                }}
              >
                <AlertTriangle size={16} color="#b86b11" />
                <span>Shared weak spot: {TEACHER_QUIZ_SEED.weakSpot}</span>
              </div>

              {reasoningGaps.map((gap) => (
                <div
                  key={`${gap.experimentCode}-${gap.topic}`}
                  className="surface-subtle"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}
                >
                  <div>
                    <div className="meta-line">
                      <span className="mono" style={{ fontWeight: 700, color: "var(--emerald)" }}>
                        {gap.experimentCode}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.86rem", fontWeight: 600 }}>{gap.topic}</div>
                  </div>
                  <span className="mono status-warning" style={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                    {gap.missCount} report(s)
                  </span>
                </div>
              ))}
            </section>

            <section className="surface">
              <h2 style={{ marginBottom: 12 }}>Class Leaderboard Snapshot</h2>
              <div className="table-wrap">
                <table className="lab-table">
                  <thead>
                    <tr>
                      <th>Learner</th>
                      <th>Pathway</th>
                      <th>Completed Labs</th>
                      <th>Concordant</th>
                      <th>XP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((row) => (
                      <tr key={row.userId}>
                        <td style={{ fontWeight: 600 }}>{row.displayName}</td>
                        <td>
                          {row.curriculum} · {row.gradeLabel}
                        </td>
                        <td className="mono">{row.completedLabs}</td>
                        <td className="mono">{row.concordantReports}</td>
                        <td className="mono">{row.xp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* MESSAGES TAB */}
        {tab === "messages" && (
          <div style={{ display: "grid", gap: 14 }}>
            <h1>Guardian &amp; Student Updates</h1>
            <div className="surface">
              <div style={{ fontWeight: 700, marginBottom: 4 }}>
                Beatrice Okello (Parent of Amani Okello)
              </div>
              <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
                Automatically notified:{" "}
                {lastQuizResult
                  ? `"Amani scored ${lastQuizResult.scorePercent}% · ${lastQuizResult.title} · ${lastQuizResult.subject}"`
                  : "No pending parent notifications."}
              </p>
              <Link href="/parent" className="btn btn-secondary btn-sm" style={{ marginTop: 12 }}>
                Open Parent View →
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
