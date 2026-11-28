"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  generateOfflineTutorCoaching,
  KCSE_PAPER_SUBJECTS,
  translateSubjectName,
  type KcsePaperCode,
} from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";
import KcsePastPapersSection from "@/components/KcsePastPapersSection";
import { ArrowUp, Bot, ChevronLeft, Trash2 } from "lucide-react";

type ChatMessage = {
  id: string;
  role: "user" | "tutor";
  text: string;
  source?: "offline" | "cloud";
};

type TutorSubject = "Biology" | "Chemistry" | "Physics" | "KCSE Paper 3";

const SUBJECT_SUGGESTIONS: Record<
  TutorSubject,
  Array<{ tag: "EXPLAIN" | "PRACTISE" | "REVISE"; bg: string; color: string; prompt: string }>
> = {
  Biology: [
    { tag: "EXPLAIN", bg: "#e6f4ee", color: "#136d47", prompt: "Explain photosynthesis simply" },
    { tag: "PRACTISE", bg: "#f1f1ec", color: "#525852", prompt: "Give me three exam questions" },
    { tag: "REVISE", bg: "#fef3e1", color: "#b86b11", prompt: "What did I get wrong last time?" },
  ],
  Chemistry: [
    { tag: "EXPLAIN", bg: "#e6f4ee", color: "#136d47", prompt: "Why do we rinse the conical flask with distilled water only?" },
    { tag: "PRACTISE", bg: "#f1f1ec", color: "#525852", prompt: "Check my KCSE 233/3 concordant titres: 25.80, 24.40, 24.35" },
    { tag: "REVISE", bg: "#fef3e1", color: "#b86b11", prompt: "Why does Nairobi water boil around 94.5 °C?" },
  ],
  Physics: [
    { tag: "EXPLAIN", bg: "#e6f4ee", color: "#136d47", prompt: "Why do iron, steel and nickel stick to a magnet while brass stays?" },
    { tag: "PRACTISE", bg: "#f1f1ec", color: "#525852", prompt: "Coach me on plotting V against I for Ohm's Law (KCSE 232/3)" },
    { tag: "REVISE", bg: "#fef3e1", color: "#b86b11", prompt: "Why does a fuse trip when rheostat resistance drops too low?" },
  ],
  "KCSE Paper 3": [
    { tag: "EXPLAIN", bg: "#e6f4ee", color: "#136d47", prompt: "Explain KCSE 233/3 burette table 2 d.p. and concordance rules" },
    { tag: "PRACTISE", bg: "#f1f1ec", color: "#525852", prompt: "How do I find the isotonic point in KCSE 231/3 potato osmosis?" },
    { tag: "REVISE", bg: "#fef3e1", color: "#b86b11", prompt: "Coach me on KCSE 232/3 gradient triangle and internal resistance" },
  ],
};

export default function TutorPage() {
  const { activeAccount, isOnline, language, t } = useShuleStore();
  const [tutorMode, setTutorMode] = useState<"general" | "kcse_practical">("general");
  const [kcsePaper, setKcsePaper] = useState<KcsePaperCode>("233/3");
  const [subject, setSubject] = useState<TutorSubject>("Biology");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);
  const [showResources, setShowResources] = useState<boolean>(false);
  const autoPromptSentRef = useRef<boolean>(false);

  const firstName = activeAccount.displayName.split(" ")[0] || "Amani";

  async function sendMessage(
    textToSend: string,
    overrideOpts?: { subject?: TutorSubject; mode?: "general" | "kcse_practical"; paper?: KcsePaperCode }
  ) {
    const clean = textToSend.trim();
    if (!clean || busy) return;

    const targetSubject = overrideOpts?.subject ?? subject;
    const targetMode = overrideOpts?.mode ?? tutorMode;
    const targetPaperBase = overrideOpts?.paper ?? kcsePaper;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setBusy(true);

    const paperCode: KcsePaperCode | "" =
      targetSubject === "Chemistry"
        ? "233/3"
        : targetSubject === "Physics"
          ? "232/3"
          : targetSubject === "Biology"
            ? "231/3"
            : targetPaperBase;

    const runLocal = () => {
      const answer = generateOfflineTutorCoaching({
        question: clean,
        subject: targetSubject === "KCSE Paper 3" ? KCSE_PAPER_SUBJECTS[targetPaperBase] : targetSubject,
        curriculum: activeAccount.curriculum,
        mode: targetSubject === "KCSE Paper 3" || targetMode === "kcse_practical" ? "kcse_practical" : "general",
        paperCode,
        language,
      });
      setMessages((prev) => [
        ...prev,
        { id: `t-${Date.now()}`, role: "tutor", text: answer, source: "offline" },
      ]);
    };

    if (!isOnline) {
      runLocal();
      setBusy(false);
      return;
    }

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: clean,
          subject: targetSubject === "KCSE Paper 3" ? KCSE_PAPER_SUBJECTS[targetPaperBase] : targetSubject,
          curriculum: activeAccount.curriculum,
          mode: targetSubject === "KCSE Paper 3" || targetMode === "kcse_practical" ? "kcse_practical" : "general",
          paperCode: paperCode || undefined,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.answer) {
        runLocal();
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `t-${Date.now()}`,
            role: "tutor",
            text: data.answer,
            source: data.offlineMode ? "offline" : "cloud",
          },
        ]);
      }
    } catch {
      runLocal();
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode") === "kcse" ? "kcse_practical" : "general";
    const paperParam = params.get("paper");
    const paper: KcsePaperCode =
      paperParam === "231/3" || paperParam === "232/3" || paperParam === "233/3"
        ? paperParam
        : "233/3";
    const subjectParam = params.get("subject");
    const promptParam = params.get("prompt") || "";

    const resolvedSubject: TutorSubject =
      subjectParam === "Chemistry" || (paper === "233/3" && mode === "kcse_practical")
        ? "Chemistry"
        : subjectParam === "Physics" || (paper === "232/3" && mode === "kcse_practical")
          ? "Physics"
          : mode === "kcse_practical"
            ? "KCSE Paper 3"
            : "Biology";

    setTutorMode(mode);
    setKcsePaper(paper);
    setSubject(resolvedSubject);

    if (promptParam && !autoPromptSentRef.current) {
      autoPromptSentRef.current = true;
      void sendMessage(promptParam, { subject: resolvedSubject, mode, paper });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const localizedSubject = translateSubjectName(subject, language);
  const titleLabel =
    subject === "KCSE Paper 3"
      ? t.kcseTutorLabel
      : language === "en"
        ? `${localizedSubject} ${t.tutorSuffix}`
        : `${t.tutorSuffix} · ${localizedSubject}`;

  const localizedSuggestions =
    subject === "Biology"
      ? [
          { tag: t.tagExplain, bg: "#e6f4ee", color: "#136d47", prompt: t.promptExplainBio },
          { tag: t.tagPractise, bg: "#f1f1ec", color: "#525852", prompt: t.promptThreeQuestions },
          { tag: t.tagRevise, bg: "#fef3e1", color: "#b86b11", prompt: t.promptWrongLastTime },
        ]
      : SUBJECT_SUGGESTIONS[subject].map((item) => ({
          ...item,
          tag: item.tag === "EXPLAIN" ? t.tagExplain : item.tag === "PRACTISE" ? t.tagPractise : t.tagRevise,
        }));

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--paper)",
        display: "flex",
        flexDirection: "column",
        maxWidth: 440,
        width: "100%",
        margin: "0 auto",
        boxShadow: "0 0 0 1px rgba(22, 30, 25, 0.06), 0 12px 36px rgba(15, 28, 22, 0.06)",
      }}
    >
      {/* Top Bar (Screenshots 3 & 4) */}
      <header
        style={{
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 14px",
          borderBottom: "1px solid var(--line)",
          background: "var(--paper)",
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Link
            href="/"
            aria-label="Back to Learning"
            style={{
              width: 34,
              height: 34,
              borderRadius: 999,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--ink)",
            }}
          >
            <ChevronLeft size={21} />
          </Link>
          <span
            style={{
              fontWeight: 700,
              fontSize: "1rem",
              fontFamily: "var(--font-display)",
              color: "var(--ink)",
            }}
          >
            {titleLabel}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <select
            aria-label="Select tutor subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value as TutorSubject)}
            style={{
              border: "1px solid var(--line)",
              background: "var(--surface)",
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: "0.76rem",
              fontWeight: 600,
              color: "var(--muted)",
            }}
          >
            <option value="Biology">{t.biology}</option>
            <option value="Chemistry">{t.chemistry}</option>
            <option value="Physics">{t.physics}</option>
            <option value="KCSE Paper 3">{t.tabKcsePaper3}</option>
          </select>

          <button
            type="button"
            aria-label="Clear chat"
            onClick={() => setMessages([])}
            style={{
              width: 34,
              height: 34,
              borderRadius: 999,
              background: "transparent",
              border: 0,
              color: "var(--muted)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <Trash2 size={18} />
          </button>
        </div>
      </header>

      {/* Main Chat / Empty Body */}
      <div style={{ flex: 1, padding: "24px 18px 18px", display: "flex", flexDirection: "column", gap: 18 }}>
        {messages.length === 0 ? (
          <div>
            <h1 style={{ fontSize: "1.65rem", fontWeight: 800, color: "var(--ink)" }}>
              {t.goodEvening}, {firstName}.
            </h1>
            <p style={{ margin: "6px 0 22px", fontSize: "0.92rem", color: "var(--muted)" }}>
              {t.tutorWorkingOn} {localizedSubject} {t.today}
            </p>

            <div style={{ display: "grid", gap: 10 }}>
              {localizedSuggestions.map((item) => (
                <button
                  key={item.prompt}
                  type="button"
                  onClick={() => sendMessage(item.prompt)}
                  style={{
                    width: "100%",
                    background: "var(--surface)",
                    border: "1px solid var(--line)",
                    borderRadius: 14,
                    padding: "13px 14px",
                    display: "flex",
                    alignItems: "center",
                    gap: 11,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      background: item.bg,
                      color: item.color,
                      borderRadius: 6,
                      padding: "4px 8px",
                      fontSize: "0.68rem",
                      fontWeight: 800,
                      letterSpacing: "0.04em",
                      flexShrink: 0,
                    }}
                  >
                    {item.tag}
                  </span>
                  <span style={{ fontSize: "0.9rem", color: "var(--ink)", fontWeight: 500 }}>
                    {item.prompt}
                  </span>
                </button>
              ))}
            </div>

            <div style={{ marginTop: 22 }}>
              <button
                type="button"
                onClick={() => setShowResources((r) => !r)}
                style={{
                  background: "transparent",
                  border: 0,
                  color: "var(--emerald)",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  padding: 0,
                  cursor: "pointer",
                }}
              >
                {showResources ? "Hide KCSE past paper links" : "KCSE Past Papers & Marking Resources →"}
              </button>
              {showResources && <KcsePastPapersSection />}
            </div>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 18 }}>
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} style={{ display: "flex", justifyContent: "flex-end" }}>
                  <div
                    style={{
                      background: "var(--charcoal)",
                      color: "#ffffff",
                      borderRadius: "18px 18px 4px 18px",
                      padding: "11px 16px",
                      maxWidth: "82%",
                      fontSize: "0.92rem",
                      lineHeight: 1.45,
                    }}
                  >
                    {m.text}
                  </div>
                </div>
              ) : (
                <div key={m.id} style={{ maxWidth: "94%" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      marginBottom: 6,
                      color: "var(--muted)",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                    }}
                  >
                    <Bot size={14} />
                    <span>{t.tutorRoleLabel}</span>
                  </div>
                  <div
                    style={{
                      color: "var(--ink)",
                      fontSize: "0.95rem",
                      lineHeight: 1.6,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {m.text}
                  </div>
                </div>
              )
            )}
            {busy && (
              <div style={{ color: "var(--muted)", fontSize: "0.86rem" }}>{t.thinking}</div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Pill Input Bar (Screenshots 3 & 4) */}
      <div
        style={{
          position: "sticky",
          bottom: 0,
          background: "var(--paper)",
          padding: "8px 14px 14px",
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 999,
            padding: "5px 6px 5px 16px",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`${t.askYourPrefix} ${localizedSubject} ${t.tutorPlaceholderSuffix}`}
            style={{
              flex: 1,
              border: 0,
              background: "transparent",
              outline: "none",
              fontSize: "0.92rem",
              color: "var(--ink)",
              minHeight: 36,
            }}
          />
          <button
            type="submit"
            disabled={!input.trim() || busy}
            aria-label="Send message"
            style={{
              width: 34,
              height: 34,
              borderRadius: 999,
              border: 0,
              background: input.trim() ? "var(--emerald)" : "#d8dbd5",
              color: "#ffffff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: input.trim() ? "pointer" : "default",
              flexShrink: 0,
            }}
          >
            <ArrowUp size={17} strokeWidth={2.4} />
          </button>
        </form>
        <div
          style={{
            textAlign: "center",
            fontSize: "0.68rem",
            color: "var(--muted)",
            marginTop: 7,
          }}
        >
          {t.tutorDisclaimer}
        </div>
      </div>
    </div>
  );
}
