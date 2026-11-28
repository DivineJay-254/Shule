"use client";

import React, { useState } from "react";
import Link from "next/link";
import { translateSubjectName, type ExperimentDiscipline } from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";
import { CheckCircle2 } from "lucide-react";

const questions: Array<{
  subject: ExperimentDiscipline;
  q: string;
  options: string[];
  answer: number;
  explain: string;
}> = [
  {
    subject: "Biology",
    q: "Food tests (Biology): Which reagent turns brick-red precipitate when heated with a reducing sugar such as glucose or pineapple juice?",
    options: [
      "Benedict's solution",
      "Iodine solution",
      "Biuret reagent",
    ],
    answer: 0,
    explain:
      "Benedict's solution reduces Cu2+ ions to insoluble red-brown copper(I) oxide when heated with reducing sugars.",
  },
  {
    subject: "Biology",
    q: "Food tests (Biology): Why does iodine solution turn starch in Irish potato blue-black?",
    options: [
      "Triiodide ions slip inside the helical coil of amylose glucose chains",
      "Starch melts iodine crystals into black carbon",
      "Protein in potato turns purple with iodine",
    ],
    answer: 0,
    explain:
      "Starch is made of long chains of glucose that coil into a spiral; iodine molecules fit inside the coil and turn blue-black.",
  },
  {
    subject: "Physics",
    q: "Magnetic materials (Physics): Which group of metals on the lab tray will all jump up and stick to a magnet?",
    options: [
      "Iron, Steel, and Nickel",
      "Copper, Aluminium, and Brass",
      "Iron, Copper, and Brass",
    ],
    answer: 0,
    explain:
      "Iron, steel (an iron alloy), and nickel are ferromagnetic materials; copper, aluminium, and brass are non-magnetic.",
  },
  {
    subject: "Chemistry",
    q: "KNEC KCSE 233/3 (Chemistry): Why should a conical flask be rinsed with distilled water rather than the analyte solution before a titration?",
    options: [
      "Rinsing with analyte leaves extra unmeasured moles in the flask, inflating the required titre",
      "Distilled water increases phenolphthalein sensitivity permanently",
      "Analyte dissolves the glass base of the flask",
    ],
    answer: 0,
    explain:
      "Per KNEC Chemistry Paper 3 standards, only pipettes and burettes are rinsed with their working solutions.",
  },
  {
    subject: "Physics",
    q: "KNEC KCSE 232/3 (Physics): Why does a safety fuse trip in a circuit if total load resistance drops too low at constant voltage?",
    options: [
      "Current surges (I = V/R) and heating (P = I²R) exceeds the fuse's thermal limit",
      "Supply voltage reverses polarity automatically",
      "Ammeters block electron flow above 1 A",
    ],
    answer: 0,
    explain:
      "Lower resistance drives higher current; resistive heating scales with I²R, melting the fuse element to protect wiring.",
  },
];

export default function QuizPage() {
  const { activeAccount, language, t, recordQuizResult } = useShuleStore();
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const score = questions.reduce(
    (n, q, i) => n + (answers[i] === q.answer ? 1 : 0),
    0
  );
  const percent = Math.round((score / questions.length) * 100);

  function handleSubmit() {
    setSubmitted(true);
    const earned = score * 20;
    const missed = questions
      .map((q, i) =>
        answers[i] !== q.answer
          ? {
              subject: q.subject,
              topic: "Practical assessment",
              question: q.q,
              wrongAnswer:
                typeof answers[i] === "number" ? q.options[answers[i]] : "Unanswered",
              correction: q.explain,
            }
          : null
      )
      .filter(
        (
          x
        ): x is {
          subject: ExperimentDiscipline;
          topic: string;
          question: string;
          wrongAnswer: string;
          correction: string;
        } => x !== null
      );

    recordQuizResult({
      xp: earned,
      label: `Food tests & practical quiz (${score}/${questions.length})`,
      scorePercent: percent,
      title: "Food tests quiz",
      subject: "Biology",
      newMistakes: missed,
    });
  }

  return (
    <main className="student-home-wrap">
      <div className="meta-line" style={{ marginBottom: 6 }}>
        <span>{t.quizKicker}</span>
        <span>·</span>
        <span className="mono">{activeAccount.xp} XP</span>
      </div>
      <h1>{t.quizTitle}</h1>
      <p className="muted" style={{ margin: "6px 0 18px", fontSize: "0.9rem" }}>
        Assigned by Ridgeview High (S.2 East). Wrong answers go straight to your Mistake Bank for revision.
      </p>

      <div style={{ display: "grid", gap: 12, marginBottom: 18 }}>
        {questions.map((q, i) => (
          <section className="surface" key={q.q} style={{ padding: 16 }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--emerald)", marginBottom: 4 }}>
              {translateSubjectName(q.subject, language).toUpperCase()}
            </div>
            <h3 style={{ marginBottom: 10 }}>
              {i + 1}. {q.q}
            </h3>
            <div style={{ display: "grid", gap: 6 }}>
              {q.options.map((o, j) => (
                <label
                  key={o}
                  style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "5px 0", cursor: "pointer", fontSize: "0.9rem" }}
                >
                  <input
                    type="radio"
                    name={`q${i}`}
                    disabled={submitted}
                    checked={answers[i] === j}
                    onChange={() =>
                      setAnswers((a) => {
                        const n = [...a];
                        n[i] = j;
                        return n;
                      })
                    }
                    style={{ marginTop: 3 }}
                  />
                  <span>{o}</span>
                </label>
              ))}
            </div>
            {submitted && (
              <p
                style={{
                  margin: "10px 0 0",
                  fontSize: "0.84rem",
                  color: answers[i] === q.answer ? "var(--emerald)" : "var(--amber)",
                }}
              >
                {answers[i] === q.answer ? "Correct. " : "Added to Mistake Bank — "}
                {q.explain}
              </p>
            )}
          </section>
        ))}
      </div>

      {!submitted ? (
        <button
          type="button"
          className="btn btn-primary"
          disabled={answers.filter((a) => typeof a === "number").length !== questions.length}
          onClick={handleSubmit}
        >
          {t.submitQuiz}
        </button>
      ) : (
        <div className="surface" style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <CheckCircle2 size={22} color="#136d47" />
            <div>
              <h2 style={{ margin: 0 }}>
                {t.quizDone} · <span className="mono">{percent}%</span> (+{score * 20} XP)
              </h2>
              <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                {t.markedInstantlySchool}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/" className="btn btn-primary btn-sm">
              {t.backToHome}
            </Link>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setAnswers([]);
                setSubmitted(false);
              }}
            >
              {t.tryAgain}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
