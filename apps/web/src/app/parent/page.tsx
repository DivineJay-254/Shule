"use client";

import React from "react";
import Link from "next/link";
import { translateSubjectName } from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";
import { Bell, ChevronLeft } from "lucide-react";

export default function ParentPage() {
  const { accounts, lastQuizResult, mistakeBank, language, t } = useShuleStore();
  const amani = accounts.find((a) => a.id === "student-amani") ?? accounts[0];
  const score = lastQuizResult?.scorePercent ?? 86;
  const quizTitle = lastQuizResult?.title ?? "Food tests quiz";
  const quizSubject = translateSubjectName(lastQuizResult?.subject ?? "Biology", language);
  const labsDone = Math.max(12, amani.completedExperimentIds.length);
  const mistakesFixedCount = 9 + mistakeBank.filter((m) => m.fixed).length;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <main className="student-home-wrap">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            fontSize: "0.84rem",
            fontWeight: 600,
            color: "var(--muted)",
          }}
        >
          <ChevronLeft size={16} />
          <span>{t.parentViewTitle}</span>
        </Link>
        <Link
          href="/teacher"
          style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--emerald)" }}
        >
          {t.schoolPortalLink}
        </Link>
      </div>

      {/* Top Notification Card (Screenshot 9 Bottom-Right Phone) */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: 16,
          padding: "13px 15px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 999,
            background: "var(--emerald-soft)",
            color: "var(--emerald)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Bell size={16} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: "0.94rem", color: "var(--ink)" }}>
            {t.amaniScored} {score}%
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: 1 }}>
            {quizTitle} · {quizSubject}
          </div>
        </div>
      </div>

      {/* Center Circular Donut Ring Card (Screenshot 9) */}
      <section
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: 18,
          padding: "28px 20px",
          textAlign: "center",
          marginBottom: 14,
        }}
      >
        <div style={{ position: "relative", width: 128, height: 128, margin: "0 auto 14px" }}>
          <svg width="128" height="128" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="#e5eae6"
              strokeWidth="10"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="#136d47"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 64 64)"
            />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.65rem",
              fontWeight: 800,
              fontFamily: "var(--font-display)",
              color: "var(--ink)",
            }}
          >
            {score}%
          </div>
        </div>

        <h1 style={{ fontSize: "1.12rem", fontWeight: 800 }}>{quizTitle}</h1>
        <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: 4 }}>
          {quizSubject} · {lastQuizResult?.markedAt ?? "marked just now"}
        </div>
      </section>

      {/* Bottom 3-Row Summary Card (Screenshot 9) */}
      <section
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: 16,
          overflow: "hidden",
        }}
      >
        {[
          {
            label: t.biologyAverage,
            value: "78%",
            bg: "var(--emerald-soft)",
            color: "var(--emerald)",
          },
          {
            label: t.labsCompleted,
            value: String(labsDone),
            bg: "var(--blue-soft)",
            color: "var(--blue)",
          },
          {
            label: t.mistakesFixed,
            value: String(mistakesFixedCount),
            bg: "var(--amber-bg)",
            color: "var(--amber)",
          },
        ].map((row, idx) => (
          <div
            key={row.label}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "15px 16px",
              borderTop: idx > 0 ? "1px solid var(--line)" : undefined,
            }}
          >
            <span style={{ fontWeight: 600, fontSize: "0.9rem", color: "var(--ink)" }}>
              {row.label}
            </span>
            <span
              style={{
                background: row.bg,
                color: row.color,
                borderRadius: 8,
                padding: "4px 10px",
                fontWeight: 700,
                fontSize: "0.8rem",
              }}
            >
              {row.value}
            </span>
          </div>
        ))}
      </section>
    </main>
  );
}
