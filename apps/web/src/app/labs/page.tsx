"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  EXPERIMENTS_CATALOG,
  getExperimentById,
  KCSE_PAST_PRACTICALS,
  KCSE_SKILL_LABELS,
  type Curriculum,
  type ExperimentDiscipline,
  type KcsePaperCode,
  type KcsePracticalSkill,
} from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";
import LabWorkspace from "@/components/labs/LabWorkspace";
import KcsePastPapersSection from "@/components/KcsePastPapersSection";
import {
  Award,
  CheckCircle2,
  FlaskConical,
  Magnet,
  MessageSquare,
  RefreshCw,
  Search,
  TestTube2,
  Trophy,
} from "lucide-react";

type LabsTab = "catalog" | "kcse" | "leaderboard" | "reports";

function LabsPageContent() {
  const searchParams = useSearchParams();
  const initialExpParam = searchParams.get("exp");
  const initialKcseParam = searchParams.get("kcse");
  const initialTabParam = searchParams.get("tab");

  const { activeAccount, isOnline, lowDataMode, assignments, leaderboard, syncOfflineQueue } =
    useShuleStore();

  const [selectedExpId, setSelectedExpId] = useState<string | null>(initialExpParam);
  const [selectedKcseId, setSelectedKcseId] = useState<string | null>(initialKcseParam);
  const [activeTab, setActiveTab] = useState<LabsTab>(
    initialTabParam === "kcse" ? "kcse" : "catalog"
  );
  const [discipline, setDiscipline] = useState<"All" | ExperimentDiscipline>("All");
  const [curriculum, setCurriculum] = useState<"All" | Curriculum>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [kcsePaper, setKcsePaper] = useState<"All" | KcsePaperCode>("All");
  const [kcseSkill, setKcseSkill] = useState<"All" | KcsePracticalSkill>("All");
  const [kcseStrand, setKcseStrand] = useState<string>("All");
  const [syncNotice, setSyncNotice] = useState<string>("");

  const filteredExperiments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EXPERIMENTS_CATALOG.filter((exp) => {
      if (discipline !== "All" && exp.discipline !== discipline) return false;
      if (curriculum !== "All" && exp.curriculum !== curriculum) return false;
      if (q) {
        return (
          exp.title.toLowerCase().includes(q) ||
          exp.code.toLowerCase().includes(q) ||
          exp.aim.toLowerCase().includes(q) ||
          exp.gradeLabel.toLowerCase().includes(q) ||
          exp.strand.toLowerCase().includes(q) ||
          exp.subStrand.toLowerCase().includes(q) ||
          exp.examPaperRef.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [discipline, curriculum, searchQuery]);

  const kcseStrands = useMemo(
    () => Array.from(new Set(KCSE_PAST_PRACTICALS.map((p) => p.strand))),
    []
  );

  const filteredKcsePracticals = useMemo(() => {
    return KCSE_PAST_PRACTICALS.filter((item) => {
      if (kcsePaper !== "All" && item.paperCode !== kcsePaper) return false;
      if (kcseSkill !== "All" && item.skill !== kcseSkill) return false;
      if (kcseStrand !== "All" && item.strand !== kcseStrand) return false;
      return true;
    });
  }, [kcsePaper, kcseSkill, kcseStrand]);

  if (selectedExpId) {
    const exp = getExperimentById(selectedExpId);
    const scenario = selectedKcseId
      ? KCSE_PAST_PRACTICALS.find((p) => p.id === selectedKcseId)
      : undefined;
    return (
      <main style={{ minHeight: "100vh" }}>
        <LabWorkspace
          experiment={exp}
          kcseScenario={scenario}
          onBackToCatalog={() => {
            setSelectedExpId(null);
            setSelectedKcseId(null);
          }}
        />
      </main>
    );
  }

  const completedSet = new Set(activeAccount.completedExperimentIds);

  async function handleFlushQueue() {
    const n = await syncOfflineQueue();
    setSyncNotice(n > 0 ? `Synced ${n} queued report(s).` : "Nothing pending to sync.");
  }

  return (
    <main className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 18,
        }}
      >
        <div>
          <div className="meta-line" style={{ marginBottom: 6 }}>
            <span>Virtual lab library</span>
            <span>·</span>
            <span className="mono">{EXPERIMENTS_CATALOG.length} practicals</span>
            <span>·</span>
            <span>
              {activeAccount.displayName} ({activeAccount.completedExperimentIds.length} completed ·{" "}
              <span className="mono">{activeAccount.xp} XP</span>)
            </span>
          </div>
          <h1>93 virtual experiments.</h1>
          <p className="muted" style={{ margin: "6px 0 0", maxWidth: 640 }}>
            Every piece of kit included. Drag, pour, heat, and record multi-trial readings mapped to Kenyan KICD CBC &amp; KNEC KCSE Paper 3.
          </p>
        </div>

        <div className="segmented" role="tablist" aria-label="Laboratory views">
          <button
            type="button"
            className={activeTab === "catalog" ? "active" : ""}
            onClick={() => setActiveTab("catalog")}
          >
            93 Labs
          </button>
          <button
            type="button"
            className={activeTab === "kcse" ? "active" : ""}
            onClick={() => setActiveTab("kcse")}
          >
            KCSE Paper 3
          </button>
          <button
            type="button"
            className={activeTab === "leaderboard" ? "active" : ""}
            onClick={() => setActiveTab("leaderboard")}
          >
            Leaderboard
          </button>
          <button
            type="button"
            className={activeTab === "reports" ? "active" : ""}
            onClick={() => setActiveTab("reports")}
          >
            Lab Log ({activeAccount.reports.length})
          </button>
        </div>
      </div>

      {/* Offline Queue Strip */}
      <div
        className="surface"
        style={{
          marginBottom: 16,
          padding: "12px 16px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div className="meta-line">
          <span className={isOnline ? "status-nominal" : "status-warning"}>
            {isOnline ? "● Online" : "✖ Offline mode (reports saved locally)"}
          </span>
          <span>·</span>
          <span>
            Offline queue: <strong className="mono">{activeAccount.offlineQueue.length}</strong> pending
          </span>
          {lowDataMode && (
            <>
              <span>·</span>
              <span>Low-data active</span>
            </>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {syncNotice && (
            <span style={{ fontSize: "0.82rem", color: "var(--emerald)", fontWeight: 600 }}>
              {syncNotice}
            </span>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!isOnline || activeAccount.offlineQueue.length === 0}
            onClick={handleFlushQueue}
          >
            <RefreshCw size={14} />
            <span>Sync now</span>
          </button>
        </div>
        {activeAccount.offlineQueue.length > 0 && (
          <div style={{ width: "100%", fontSize: "0.76rem", color: "var(--muted)" }}>
            Pending: {activeAccount.offlineQueue.map((q) => q.label).slice(0, 3).join(" · ")}
          </div>
        )}
      </div>

      {activeTab === "catalog" && (
        <>
          {/* Featured Screenshot Practicals: Food tests & Magnetic materials */}
          <div className="grid-2" style={{ marginBottom: 18 }}>
            <button
              type="button"
              onClick={() => {
                setSelectedKcseId(null);
                setSelectedExpId("bio-31");
              }}
              className="surface"
              style={{
                padding: 10,
                display: "grid",
                gap: 10,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  height: 76,
                  borderRadius: 12,
                  background: "var(--emerald-mint)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <TestTube2 size={26} color="#136d47" />
              </div>
              <div style={{ padding: "0 4px 2px" }}>
                <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ink)" }}>
                  Food tests
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: 2 }}>
                  Biology · practical
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedKcseId(null);
                setSelectedExpId("phys-31");
              }}
              className="surface"
              style={{
                padding: 10,
                display: "grid",
                gap: 10,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  height: 76,
                  borderRadius: 12,
                  background: "var(--indigo-soft)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Magnet size={26} color="#4338ca" />
              </div>
              <div style={{ padding: "0 4px 2px" }}>
                <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ink)" }}>
                  Magnetic materials
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: 2 }}>
                  Physics · practical
                </div>
              </div>
            </button>
          </div>

          {assignments.length > 0 && (
            <section className="surface" style={{ marginBottom: 18 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: 10,
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <h2 style={{ fontSize: "1.05rem", margin: 0 }}>Assigned Class Practicals</h2>
                <span className="muted" style={{ fontSize: "0.82rem" }}>
                  Set by Ridgeview High · Tracked in Teacher View
                </span>
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                {assignments.slice(0, 3).map((a) => {
                  const done = completedSet.has(a.experimentId);
                  return (
                    <div key={a.id} className="surface-subtle" style={{ display: "grid", gap: 8 }}>
                      <div className="meta-line">
                        <span className="mono" style={{ fontWeight: 700, color: "var(--emerald)" }}>
                          {a.experimentCode}
                        </span>
                        {a.paperCode && (
                          <>
                            <span>·</span>
                            <span>KCSE {a.paperCode}</span>
                          </>
                        )}
                        <span>·</span>
                        <span>{a.dueLabel}</span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{a.title}</div>
                      <p className="muted" style={{ margin: 0, fontSize: "0.8rem", lineHeight: 1.45 }}>
                        {a.instructions}
                      </p>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span className={done ? "status-nominal" : "muted"} style={{ fontSize: "0.8rem" }}>
                          {done ? "● Submitted" : "Pending"}
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setSelectedKcseId(null);
                            setSelectedExpId(a.experimentId);
                          }}
                        >
                          Open practical
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <div
            className="surface"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 18,
              padding: 14,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <div className="segmented" role="group" aria-label="Filter by discipline">
                {(["All", "Chemistry", "Physics", "Biology"] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={discipline === d ? "active" : ""}
                    onClick={() => setDiscipline(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>

              <div className="segmented" role="group" aria-label="Filter by curriculum">
                {(["All", "CBC", "8-4-4"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={curriculum === c ? "active" : ""}
                    onClick={() => setCurriculum(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ position: "relative", width: "100%" }}>
              <Search
                size={15}
                style={{
                  position: "absolute",
                  left: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--muted)",
                }}
              />
              <input
                type="search"
                className="field"
                style={{ paddingLeft: 34 }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, strand, KCSE 233/3..."
                aria-label="Search experiments"
              />
            </div>
          </div>

          <div className="meta-line" style={{ marginBottom: 14 }}>
            <span>
              Showing <strong className="mono">{filteredExperiments.length}</strong> of{" "}
              <strong className="mono">{EXPERIMENTS_CATALOG.length}</strong> practicals
            </span>
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {filteredExperiments.map((exp) => {
              const done = completedSet.has(exp.id);
              const badgeColor =
                exp.discipline === "Physics"
                  ? "var(--indigo)"
                  : exp.discipline === "Chemistry"
                    ? "var(--crimson)"
                    : "var(--emerald)";
              return (
                <article
                  key={exp.id}
                  className="surface"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div>
                    <div className="meta-line" style={{ marginBottom: 6 }}>
                      <span className="mono" style={{ fontWeight: 700, color: badgeColor }}>
                        {exp.code}
                      </span>
                      <span>·</span>
                      <span>{exp.examPaperRef}</span>
                    </div>
                    <h3 style={{ marginBottom: 4 }}>{exp.title}</h3>
                    <div className="meta-line" style={{ marginBottom: 6 }}>
                      <span>{exp.strand}</span>
                    </div>
                    <p className="muted" style={{ margin: 0, fontSize: "0.85rem", lineHeight: 1.5 }}>
                      {exp.aim}
                    </p>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      paddingTop: 10,
                      borderTop: "1px solid var(--line)",
                    }}
                  >
                    <div className="meta-line">
                      <span className="mono">{exp.xpReward} XP</span>
                      {done && (
                        <>
                          <span>·</span>
                          <span
                            className="status-nominal"
                            style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                          >
                            <CheckCircle2 size={13} /> Done
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setSelectedKcseId(null);
                        setSelectedExpId(exp.id);
                      }}
                    >
                      <FlaskConical size={14} />
                      <span>Open lab</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {activeTab === "kcse" && (
        <>
          <div className="surface" style={{ marginBottom: 18, padding: 16 }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div className="segmented" role="group" aria-label="Filter by KCSE paper code">
                {(
                  [
                    ["All", "All Papers"],
                    ["233/3", "Chem 233/3"],
                    ["232/3", "Phys 232/3"],
                    ["231/3", "Bio 231/3"],
                  ] as const
                ).map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    className={kcsePaper === code ? "active" : ""}
                    onClick={() => setKcsePaper(code)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div style={{ display: "grid", gap: 10, width: "100%" }}>
                <select
                  className="field"
                  aria-label="Filter by practical skill"
                  value={kcseSkill}
                  onChange={(e) => setKcseSkill(e.target.value as "All" | KcsePracticalSkill)}
                >
                  <option value="All">All Practical Skills</option>
                  {(Object.keys(KCSE_SKILL_LABELS) as KcsePracticalSkill[]).map((sk) => (
                    <option key={sk} value={sk}>
                      {KCSE_SKILL_LABELS[sk]}
                    </option>
                  ))}
                </select>

                <select
                  className="field"
                  aria-label="Filter by strand"
                  value={kcseStrand}
                  onChange={(e) => setKcseStrand(e.target.value)}
                >
                  <option value="All">All Strands / Topics</option>
                  {kcseStrands.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
            {filteredKcsePracticals.map((item) => (
              <article
                key={item.id}
                className="surface"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div>
                  <div className="meta-line" style={{ marginBottom: 6 }}>
                    <span className="mono" style={{ fontWeight: 700, color: "var(--emerald)" }}>
                      {item.subject} {item.paperCode}
                    </span>
                    <span>·</span>
                    <span>{item.strand}</span>
                    <span>·</span>
                    <span>{KCSE_SKILL_LABELS[item.skill]}</span>
                  </div>
                  <h3 style={{ marginBottom: 6 }}>{item.title}</h3>
                  <p className="muted" style={{ margin: "0 0 8px", fontSize: "0.86rem", lineHeight: 1.5 }}>
                    {item.prompt}
                  </p>
                  <p style={{ margin: "0 0 8px", fontSize: "0.82rem", color: "var(--ink)" }}>
                    <strong>Table &amp; Graph Convention:</strong> {item.tableAndGraphConvention}
                  </p>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: "0.82rem", color: "var(--muted)" }}>
                    {item.markingChecklist.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    flexWrap: "wrap",
                    paddingTop: 10,
                    borderTop: "1px solid var(--line)",
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setSelectedKcseId(item.id);
                      setSelectedExpId(item.linkedExperimentId);
                    }}
                  >
                    <FlaskConical size={14} />
                    <span>Practise in Lab</span>
                  </button>
                  <Link
                    href={`/tutor?mode=kcse&paper=${encodeURIComponent(
                      item.paperCode
                    )}&skill=${encodeURIComponent(
                      KCSE_SKILL_LABELS[item.skill]
                    )}&scenario=${encodeURIComponent(item.title)}&prompt=${encodeURIComponent(
                      item.tutorPrompt
                    )}`}
                    className="btn btn-secondary btn-sm"
                  >
                    <MessageSquare size={14} />
                    <span>Ask Tutor</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <KcsePastPapersSection />
        </>
      )}

      {activeTab === "leaderboard" && (
        <div style={{ display: "grid", gap: 14 }}>
          <section className="surface">
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <Trophy size={18} color="#136d47" />
              <h2>Laboratory Leaderboard</h2>
            </div>
            <div className="table-wrap">
              <table className="lab-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Learner</th>
                    <th>Pathway</th>
                    <th>Labs</th>
                    <th>XP</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((entry, idx) => (
                    <tr
                      key={entry.userId}
                      style={{
                        background: entry.isCurrentUser ? "var(--emerald-soft)" : undefined,
                        fontWeight: entry.isCurrentUser ? 700 : 400,
                      }}
                    >
                      <td className="mono">#{idx + 1}</td>
                      <td>
                        {entry.displayName}
                        {entry.isCurrentUser ? " (You)" : ""}
                      </td>
                      <td>
                        {entry.curriculum} · {entry.gradeLabel}
                      </td>
                      <td className="mono">{entry.completedLabs}</td>
                      <td className="mono">{entry.xp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="surface">
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <Award size={18} color="#136d47" />
              <h2>Earned Badges ({activeAccount.badges.length})</h2>
            </div>
            {activeAccount.badges.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                No badges unlocked yet for {activeAccount.displayName}. Complete concordant multi-trial practicals to unlock badges.
              </p>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {activeAccount.badges.map((b) => (
                  <div key={b.id} className="surface-subtle">
                    <div style={{ fontWeight: 700 }}>{b.title}</div>
                    <p className="muted" style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>
                      {b.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === "reports" && (
        <div style={{ display: "grid", gap: 16 }}>
          {activeAccount.reports.length === 0 ? (
            <div className="surface">
              <p className="muted" style={{ margin: 0 }}>
                No saved lab report snapshots yet for {activeAccount.displayName}. Open any practical to record trials and submit.
              </p>
            </div>
          ) : (
            activeAccount.reports.map((rep) => (
              <article key={rep.id} className="surface">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div className="meta-line">
                      <span className="mono" style={{ fontWeight: 700, color: "var(--emerald)" }}>
                        {rep.experimentCode}
                      </span>
                      <span>·</span>
                      <span>{rep.discipline}</span>
                      <span>·</span>
                      <span className={rep.synced ? "status-nominal" : "status-warning"}>
                        {rep.synced ? "● Synced" : "▲ Queued offline"}
                      </span>
                    </div>
                    <h3 style={{ marginTop: 4 }}>{rep.experimentTitle}</h3>
                  </div>
                  <div className="mono" style={{ fontWeight: 700, color: "var(--emerald)" }}>
                    +{rep.xpEarned} XP
                  </div>
                </div>

                <div className="meta-line" style={{ marginTop: 10 }}>
                  <span>
                    Valid trials:{" "}
                    <strong className="mono">
                      {rep.summary.validTrials}/{rep.summary.totalTrials}
                    </strong>
                  </span>
                  <span>·</span>
                  <span>
                    Clean average: <strong className="mono">{rep.summary.cleanAverage ?? "—"}</strong>
                  </span>
                </div>

                {rep.feedback && (
                  <div className="surface-subtle" style={{ marginTop: 10, display: "grid", gap: 4 }}>
                    <div className="meta-line">
                      <strong style={{ color: "var(--ink)" }}>
                        KCSE Paper 3 Check: {rep.feedback.overallGrade}
                      </strong>
                      <span>·</span>
                      <span>Table: {rep.feedback.tableConsistency.status}</span>
                      <span>·</span>
                      <span>Avg: {rep.feedback.averagesAndDerived.status}</span>
                      <span>·</span>
                      <span>Units: {rep.feedback.unitsAndSigFigs.status}</span>
                      <span>·</span>
                      <span>Reasoning: {rep.feedback.postLabReasoning.status}</span>
                    </div>
                    {rep.feedback.missedReasoningTopics.length > 0 && (
                      <div style={{ fontSize: "0.78rem", color: "var(--amber)", fontWeight: 600 }}>
                        Gap: {rep.feedback.missedReasoningTopics[0]}
                      </div>
                    )}
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      )}
    </main>
  );
}

export default function LabsPage() {
  return (
    <Suspense
      fallback={
        <main className="container">
          <p className="muted">Loading laboratory...</p>
        </main>
      }
    >
      <LabsPageContent />
    </Suspense>
  );
}
