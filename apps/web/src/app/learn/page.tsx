"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  EXPERIMENTS_CATALOG,
  KCSE_PAST_PRACTICALS,
  KCSE_SKILL_LABELS,
  translateSubjectName,
  type ExperimentDiscipline,
  type KcsePaperCode,
  type KcsePracticalSkill,
} from "@shule/shared";
import { lessons } from "@/lib/demo-data";
import { useShuleStore } from "@/lib/shule-store";
import KcsePastPapersSection from "@/components/KcsePastPapersSection";

export default function LearnPage() {
  const { activeAccount, language, t } = useShuleStore();
  const [mode, setMode] = useState<"curriculum" | "kcse">("curriculum");
  const [pathway, setPathway] = useState<"All" | "CBC" | "8-4-4">("All");
  const [kcseSubject, setKcseSubject] = useState<"All" | ExperimentDiscipline>("All");
  const [kcsePaper, setKcsePaper] = useState<"All" | KcsePaperCode>("All");
  const [kcseSkill, setKcseSkill] = useState<"All" | KcsePracticalSkill>("All");

  const filteredUnits = lessons.filter(
    (l) => pathway === "All" || l.curriculum === pathway
  );

  const practicalLinks = EXPERIMENTS_CATALOG.filter(
    (e) => pathway === "All" || e.curriculum === pathway
  ).slice(0, 12);

  const filteredKcse = useMemo(
    () =>
      KCSE_PAST_PRACTICALS.filter((item) => {
        if (kcseSubject !== "All" && item.subject !== kcseSubject) return false;
        if (kcsePaper !== "All" && item.paperCode !== kcsePaper) return false;
        if (kcseSkill !== "All" && item.skill !== kcseSkill) return false;
        return true;
      }),
    [kcseSubject, kcsePaper, kcseSkill]
  );

  return (
    <main className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <div className="meta-line" style={{ marginBottom: 6 }}>
            <span>{t.libraryKicker}</span>
            <span>·</span>
            <span>KICD CBC &amp; KNEC 8-4-4 (KCSE)</span>
            <span>·</span>
            <span>{activeAccount.curriculum}</span>
          </div>
          <h1>{t.libraryHeadline}</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            {t.librarySub}
          </p>
        </div>

        <div className="segmented" role="tablist" aria-label="Learning mode">
          <button
            type="button"
            className={mode === "curriculum" ? "active" : ""}
            onClick={() => setMode("curriculum")}
          >
            {t.cbcStrandsTab}
          </button>
          <button
            type="button"
            className={mode === "kcse" ? "active" : ""}
            onClick={() => setMode("kcse")}
          >
            {t.kcsePracticalsTab}
          </button>
        </div>
      </div>

      {mode === "curriculum" ? (
        <>
          {/* Resume Card matching Home */}
          <section
            style={{
              background: "var(--emerald)",
              color: "#ffffff",
              borderRadius: 18,
              padding: "16px 18px",
              marginBottom: 18,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 14,
              flexWrap: "wrap",
            }}
          >
            <div>
              <div style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.06em", opacity: 0.85 }}>
                IN PROGRESS · 42% READ
              </div>
              <div style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: 2 }}>
                Biology · Nutrition in plants (Photosynthesis)
              </div>
            </div>
            <Link
              href="/tutor?subject=Biology&prompt=Explain%20photosynthesis%20simply"
              style={{
                background: "#ffffff",
                color: "var(--emerald)",
                borderRadius: 999,
                padding: "8px 16px",
                fontWeight: 700,
                fontSize: "0.84rem",
              }}
            >
              Ask Biology tutor
            </Link>
          </section>

          <div style={{ marginBottom: 16 }}>
            <div className="segmented" role="group" aria-label="Filter curriculum pathway">
              {(["All", "CBC", "8-4-4"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={pathway === p ? "active" : ""}
                  onClick={() => setPathway(p)}
                >
                  {p === "All" ? "All Pathways" : p === "CBC" ? "CBC (KICD)" : "8-4-4 (KCSE)"}
                </button>
              ))}
            </div>
          </div>

          <section className="surface" style={{ marginBottom: 22 }}>
            <h2 style={{ marginBottom: 14 }}>Kenyan Curriculum Strands &amp; Units</h2>
            <div style={{ display: "grid", gap: 14 }}>
              {filteredUnits.map((l) => (
                <div
                  key={l.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 14,
                    paddingTop: 12,
                    borderTop: "1px solid var(--line)",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div className="meta-line">
                      <span style={{ fontWeight: 700, color: "var(--emerald)" }}>
                        {l.examPaperRef}
                      </span>
                      <span>·</span>
                      <span>{l.strand}</span>
                      <span>·</span>
                      <span>{l.subStrand}</span>
                      <span>·</span>
                      <span className="mono">{l.durationMinutes} min</span>
                    </div>
                    <h3 style={{ marginTop: 4 }}>{l.title}</h3>
                  </div>
                  <Link
                    className="btn btn-secondary btn-sm"
                    href={`/labs?exp=${l.linkedExperimentId}`}
                  >
                    Open practical lab →
                  </Link>
                </div>
              ))}
            </div>
          </section>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 12,
            }}
          >
            <h2>Syllabus-Mapped Practicals</h2>
            <Link href="/labs" style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--emerald)" }}>
              Browse all {EXPERIMENTS_CATALOG.length} →
            </Link>
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {practicalLinks.map((exp) => (
              <div key={exp.id} className="surface" style={{ display: "grid", gap: 10 }}>
                <div className="meta-line">
                  <span className="mono" style={{ color: "var(--emerald)", fontWeight: 700 }}>
                    {exp.code}
                  </span>
                  <span>·</span>
                  <span>{exp.examPaperRef}</span>
                </div>
                <h3>{exp.title}</h3>
                <p className="muted" style={{ margin: 0, fontSize: "0.84rem" }}>
                  {exp.strand} · {exp.subStrand}
                </p>
                <Link href={`/labs?exp=${exp.id}`} className="btn btn-secondary btn-sm">
                  Launch lab
                </Link>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div
            className="surface"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 18,
              padding: 14,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <div className="segmented" role="group" aria-label="Filter by subject">
                {(["All", "Chemistry", "Physics", "Biology"] as const).map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    className={kcseSubject === sub ? "active" : ""}
                    onClick={() => setKcseSubject(sub)}
                  >
                    {sub === "All" ? sub : translateSubjectName(sub, language)}
                  </button>
                ))}
              </div>

              <div className="segmented" role="group" aria-label="Filter by KCSE paper code">
                {(["All", "233/3", "232/3", "231/3"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    className={kcsePaper === code ? "active" : ""}
                    onClick={() => setKcsePaper(code)}
                  >
                    {code === "All" ? "All Papers" : code}
                  </button>
                ))}
              </div>
            </div>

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
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {filteredKcse.map((item) => (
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
                  <p className="muted" style={{ margin: "0 0 8px", fontSize: "0.86rem" }}>
                    {item.prompt}
                  </p>
                  <p style={{ margin: 0, fontSize: "0.82rem" }}>
                    <strong>Table &amp; Graph Convention:</strong> {item.tableAndGraphConvention}
                  </p>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                    paddingTop: 10,
                    borderTop: "1px solid var(--line)",
                  }}
                >
                  <Link
                    href={`/labs?exp=${item.linkedExperimentId}&kcse=${item.id}`}
                    className="btn btn-primary btn-sm"
                  >
                    Practise in Lab →
                  </Link>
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
                    Ask AI Coach
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <KcsePastPapersSection />
        </>
      )}
    </main>
  );
}
