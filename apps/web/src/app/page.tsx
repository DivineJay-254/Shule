"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SHULE_LANGUAGES, type ShuleLanguage } from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";
import {
  AlertTriangle,
  Atom,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  Globe,
  Layers,
  Leaf,
  Magnet,
  MessageSquare,
  RotateCw,
  Star,
  X,
} from "lucide-react";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || "SH";
}

export default function Home() {
  const {
    activeAccount,
    isOnline,
    syncOfflineQueue,
    lastSyncedLabel,
    language,
    setLanguage,
    t,
    mistakeBank,
    toggleMistakeFixed,
    flashcards,
    toggleFlashcardMastered,
    lastQuizResult,
    dismissQuizBanner,
  } = useShuleStore();

  const [mistakeModalOpen, setMistakeModalOpen] = useState(false);
  const [flashcardModalOpen, setFlashcardModalOpen] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string>("");

  const isFresh = activeAccount.xp === 0 && activeAccount.completedExperimentIds.length === 0;
  const unfixedCount = isFresh ? 0 : mistakeBank.filter((m) => !m.fixed).length;
  const flashcardCount = flashcards.length;
  const heroPercent = isFresh ? 0 : 42;
  const bioAvg = isFresh ? 0 : 78;
  const chemAvg = isFresh ? 0 : 64;
  const physAvg = isFresh ? 0 : 71;

  async function handleSyncNow() {
    if (!isOnline) {
      setSyncNotice(t.offlineModeLabel);
      return;
    }
    const n = await syncOfflineQueue();
    setSyncNotice(n > 0 ? `${t.syncedJustNow} (${n})` : t.syncedJustNow);
  }

  const currentCard = flashcards[cardIndex] ?? flashcards[0];

  return (
    <main className="student-home-wrap">
      {/* Quiz Done Notification Banner (Screenshots 8 & 9) */}
      {lastQuizResult && !isFresh && (
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 16,
            padding: "11px 14px",
            marginBottom: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <Link
            href="/parent"
            style={{ display: "flex", alignItems: "center", gap: 11, flex: 1 }}
          >
            <span
              style={{
                width: 30,
                height: 30,
                borderRadius: 999,
                background: "var(--emerald-soft)",
                color: "var(--emerald)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <CheckCircle2 size={17} />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--ink)" }}>
                {t.quizDone} · {lastQuizResult.scorePercent}%
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                {t.markedInstantlySchool}
              </div>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={dismissQuizBanner}
            style={{
              background: "transparent",
              border: 0,
              color: "var(--muted)",
              cursor: "pointer",
              padding: 4,
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Header Greeting Row (Screenshot 1) */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <Link href="/profile" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 999,
              background: "#e3efe8",
              color: "var(--emerald)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "0.92rem",
              fontFamily: "var(--font-display)",
            }}
          >
            {getInitials(activeAccount.displayName)}
          </div>
          <div>
            <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>{t.goodEvening}</div>
            <div
              style={{
                fontSize: "1.12rem",
                fontWeight: 800,
                fontFamily: "var(--font-display)",
                color: "var(--ink)",
                lineHeight: 1.15,
              }}
            >
              {activeAccount.displayName}
            </div>
          </div>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              background: "var(--surface)",
              border: "1px solid var(--line)",
              borderRadius: 999,
              padding: "4px 8px",
            }}
          >
            <Globe size={13} color="#136d47" />
            <select
              id="home-language-select"
              aria-label={t.languageTitle}
              value={language}
              onChange={(e) => setLanguage(e.target.value as ShuleLanguage)}
              style={{
                border: 0,
                background: "transparent",
                fontSize: "0.76rem",
                fontWeight: 700,
                color: "var(--ink)",
                cursor: "pointer",
                outline: "none",
              }}
            >
              {SHULE_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName}
                </option>
              ))}
            </select>
          </div>

          <Link
            href="/profile"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              background: "var(--amber-bg)",
              color: "var(--amber)",
              borderRadius: 999,
              padding: "6px 12px",
              fontSize: "0.84rem",
              fontWeight: 700,
            }}
          >
            <Star size={14} strokeWidth={2.2} />
            <span>{activeAccount.xp.toLocaleString("en-US")}</span>
          </Link>
        </div>
      </header>

      {/* Emerald Hero Banner Card (Screenshot 1) */}
      <section
        style={{
          background: "var(--emerald)",
          color: "#ffffff",
          borderRadius: 18,
          padding: 18,
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 11,
              background: "rgba(255,255,255,0.16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Leaf size={20} color="#ffffff" />
          </div>
          <div>
            <div
              style={{
                fontSize: "0.66rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "rgba(255,255,255,0.8)",
                textTransform: "uppercase",
              }}
            >
              {t.continueStopped}
            </div>
            <div
              style={{
                fontSize: "1.02rem",
                fontWeight: 700,
                fontFamily: "var(--font-display)",
                marginTop: 2,
              }}
            >
              {t.bioNutrition}
            </div>
          </div>
        </div>

        <div
          style={{
            height: 4,
            borderRadius: 999,
            background: "rgba(255,255,255,0.22)",
            overflow: "hidden",
            marginBottom: 14,
          }}
        >
          <div
            style={{
              width: `${heroPercent}%`,
              height: "100%",
              background: "#ffffff",
              borderRadius: 999,
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <span style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.9)" }}>
            {heroPercent}% {t.readPhotosynthesis}
          </span>
          <Link
            href="/labs?exp=bio-31"
            style={{
              background: "#ffffff",
              color: "var(--emerald)",
              borderRadius: 999,
              padding: "7px 18px",
              fontSize: "0.84rem",
              fontWeight: 700,
            }}
          >
            {t.resume}
          </Link>
        </div>
      </section>

      {/* 2x2 Quick Action Cards (Screenshots 1 & 2) */}
      <section className="grid-2" style={{ marginBottom: 22 }}>
        <Link
          href="/tutor"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 16,
            padding: 14,
            display: "grid",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "var(--lavender-soft)",
              color: "var(--lavender)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MessageSquare size={17} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ink)" }}>
              {t.askStudyHelp}
            </div>
            <div style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: 2 }}>
              {t.offlineAiReady}
            </div>
          </div>
        </Link>

        <Link
          href="/quiz"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 16,
            padding: 14,
            display: "grid",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "var(--blue-soft)",
              color: "var(--blue)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ClipboardCheck size={17} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ink)" }}>
              {t.takeQuiz}
            </div>
            <div style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: 2 }}>
              {t.twoWaiting}
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMistakeModalOpen(true)}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 16,
            padding: 14,
            display: "grid",
            gap: 10,
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "var(--amber-bg)",
              color: "var(--amber)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AlertTriangle size={17} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ink)" }}>
              {t.mistakeBank}
            </div>
            <div style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: 2 }}>
              {unfixedCount} {t.toFix}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setCardIndex(0);
            setCardFlipped(false);
            setFlashcardModalOpen(true);
          }}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 16,
            padding: 14,
            display: "grid",
            gap: 10,
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "var(--emerald-soft)",
              color: "var(--emerald)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Layers size={17} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ink)" }}>
              {t.flashcards}
            </div>
            <div style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: 2 }}>
              {flashcardCount} {t.saved}
            </div>
          </div>
        </button>
      </section>

      {/* Virtual labs section (Screenshots 1 & 2) */}
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <h2 style={{ fontSize: "1.02rem", fontWeight: 700 }}>{t.virtualLabs}</h2>
        <Link
          href="/labs"
          style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--emerald)" }}
        >
          {t.labLibrary}
        </Link>
      </div>

      <section className="grid-2" style={{ marginBottom: 22 }}>
        <Link
          href="/labs?exp=bio-31"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 16,
            padding: 10,
            display: "grid",
            gap: 10,
          }}
        >
          <div
            style={{
              height: 82,
              borderRadius: 12,
              background: "var(--emerald-mint)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--emerald)",
            }}
          >
            <FlaskConical size={28} strokeWidth={1.8} />
          </div>
          <div style={{ padding: "0 4px 4px" }}>
            <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ink)" }}>
              {t.foodTests}
            </div>
            <div style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: 2 }}>
              {t.bioPractical}
            </div>
          </div>
        </Link>

        <Link
          href="/labs?exp=phys-31"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 16,
            padding: 10,
            display: "grid",
            gap: 10,
          }}
        >
          <div
            style={{
              height: 82,
              borderRadius: 12,
              background: "var(--emerald-mint)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--emerald)",
            }}
          >
            <Magnet size={28} strokeWidth={1.8} />
          </div>
          <div style={{ padding: "0 4px 4px" }}>
            <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ink)" }}>
              {t.magneticMaterials}
            </div>
            <div style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: 2 }}>
              {t.physPractical}
            </div>
          </div>
        </Link>
      </section>

      {/* Your subjects section (Screenshot 2) */}
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <h2 style={{ fontSize: "1.02rem", fontWeight: 700 }}>{t.yourSubjects}</h2>
        <Link
          href="/learn"
          style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--emerald)" }}
        >
          {t.seeAll}
        </Link>
      </div>

      <section className="grid-3" style={{ marginBottom: 22 }}>
        {[
          {
            name: t.biology,
            avg: bioAvg,
            color: "#136d47",
            icon: Leaf,
            href: "/learn?subject=Biology",
          },
          {
            name: t.chemistry,
            avg: chemAvg,
            color: "#b91c1c",
            icon: FlaskConical,
            href: "/learn?subject=Chemistry",
          },
          {
            name: t.physics,
            avg: physAvg,
            color: "#1d4ed8",
            icon: Atom,
            href: "/learn?subject=Physics",
          },
        ].map((sub) => {
          const Icon = sub.icon;
          return (
            <Link
              key={sub.name}
              href={sub.href}
              style={{
                background: "var(--surface)",
                border: "1px solid var(--line)",
                borderRadius: 16,
                padding: 12,
                display: "grid",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: sub.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                }}
              >
                <Icon size={17} />
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--ink)" }}>
                {sub.name}
              </div>
              <div
                style={{
                  height: 4,
                  borderRadius: 999,
                  background: "#e7e9e4",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${sub.avg}%`,
                    height: "100%",
                    background: sub.color,
                    borderRadius: 999,
                  }}
                />
              </div>
              <div style={{ fontSize: "0.74rem", color: "var(--muted)" }}>
                {sub.avg}% {t.average}
              </div>
            </Link>
          );
        })}
      </section>

      {/* Bottom Sync Footer (Screenshot 2) */}
      <div style={{ textAlign: "center", paddingTop: 4 }}>
        <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
          {syncNotice ||
            (!isOnline
              ? `${t.offlineModeLabel} · ${activeAccount.offlineQueue.length}`
              : activeAccount.offlineQueue.length > 0
                ? `${activeAccount.offlineQueue.length} ${t.queuedBadge}`
                : lastSyncedLabel === "Synced just now"
                  ? t.syncedJustNow
                  : t.synced2HoursAgo)}
        </div>
        <button
          type="button"
          onClick={handleSyncNow}
          style={{
            background: "transparent",
            border: 0,
            color: "var(--emerald)",
            fontWeight: 700,
            fontSize: "0.86rem",
            marginTop: 4,
            cursor: "pointer",
          }}
        >
          {t.syncNow}
        </button>
      </div>

      {/* Mistake Bank Modal */}
      {mistakeModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Mistake Bank"
          onClick={() => setMistakeModalOpen(false)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <div>
                <h2>Mistake Bank</h2>
                <div style={{ fontSize: "0.82rem", color: "var(--muted)", marginTop: 2 }}>
                  {unfixedCount} to fix · Review missed questions to earn mastery
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setMistakeModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              {mistakeBank.map((m) => (
                <div
                  key={m.id}
                  style={{
                    border: "1px solid var(--line)",
                    borderRadius: 14,
                    padding: 13,
                    background: m.fixed ? "var(--emerald-soft)" : "var(--surface)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        color: m.fixed ? "var(--emerald)" : "var(--amber)",
                      }}
                    >
                      {m.subject} · {m.topic}
                    </span>
                    <button
                      type="button"
                      className={`btn btn-sm ${m.fixed ? "btn-secondary" : "btn-primary"}`}
                      onClick={() => toggleMistakeFixed(m.id)}
                    >
                      <Check size={14} />
                      <span>{m.fixed ? "Fixed" : "Mark fixed"}</span>
                    </button>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem", marginBottom: 4 }}>
                    {m.question}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--crimson)", marginBottom: 4 }}>
                    Your answer: {m.wrongAnswer}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "var(--emerald)", fontWeight: 600 }}>
                    Correct: {m.correction}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Flashcards Interactive Modal */}
      {flashcardModalOpen && currentCard && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Flashcards"
          onClick={() => setFlashcardModalOpen(false)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <div>
                <h2>Flashcards</h2>
                <div style={{ fontSize: "0.82rem", color: "var(--muted)", marginTop: 2 }}>
                  Card {cardIndex + 1} of {flashcards.length} · {currentCard.subject}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFlashcardModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCardFlipped((f) => !f)}
              style={{
                width: "100%",
                minHeight: 170,
                borderRadius: 16,
                border: "1px solid var(--line)",
                background: cardFlipped ? "var(--emerald-soft)" : "var(--paper)",
                padding: 20,
                textAlign: "center",
                cursor: "pointer",
                display: "grid",
                placeItems: "center",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  color: cardFlipped ? "var(--emerald)" : "var(--muted)",
                  textTransform: "uppercase",
                }}
              >
                {cardFlipped ? "Answer (tap to flip)" : "Prompt (tap to reveal)"}
              </span>
              <span style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--ink)" }}>
                {cardFlipped ? currentCard.back : currentCard.front}
              </span>
            </button>

            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setCardFlipped(false);
                  setCardIndex((i) => (i - 1 + flashcards.length) % flashcards.length);
                }}
              >
                Previous
              </button>
              <button
                type="button"
                className={`btn btn-sm ${currentCard.mastered ? "btn-primary" : "btn-secondary"}`}
                onClick={() => toggleFlashcardMastered(currentCard.id)}
              >
                <RotateCw size={14} />
                <span>{currentCard.mastered ? "Mastered" : "Got it"}</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setCardFlipped(false);
                  setCardIndex((i) => (i + 1) % flashcards.length);
                }}
              >
                Next card
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
