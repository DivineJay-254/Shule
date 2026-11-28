"use client";

import React from "react";
import {
  FOOD_TEST_REAGENTS,
  FOOD_TEST_SAMPLES,
  type LabAction,
  type LabBenchState,
} from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";

type Props = {
  state: LabBenchState;
  dispatch: (action: LabAction) => void;
  onRecordTrial: () => void;
  activeTrialNum: number;
};

export default function FoodTestsBench({
  state,
  dispatch,
  onRecordTrial,
}: Props) {
  const { t } = useShuleStore();
  const sample = state.foodSample || FOOD_TEST_SAMPLES[0];
  const reagent = state.foodReagent || FOOD_TEST_REAGENTS[0].name;
  const tubeColor = state.foodTubeColor || "#1e2440";
  const resultText = state.foodResultText || "Turns blue-black: starch present.";

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {/* Stage Card (Exact Screenshot 6) */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: 16,
          padding: 14,
          display: "grid",
          gap: 10,
        }}
      >
        <div>
          <span
            style={{
              display: "inline-block",
              background: "var(--emerald-soft)",
              color: "var(--emerald)",
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: "0.72rem",
              fontWeight: 700,
            }}
          >
            {t.testTubes}
          </span>
        </div>

        {/* Visual Test Tube + Wooden Rack Bench */}
        <div
          style={{
            borderRadius: 12,
            overflow: "hidden",
            border: "1px solid var(--line)",
            background: "#ffffff",
          }}
        >
          <svg viewBox="0 0 360 170" style={{ width: "100%", height: "auto", display: "block" }}>
            <rect x="0" y="142" width="360" height="28" fill="#efeae0" />
            <rect x="86" y="142" width="54" height="5" rx="2" fill="#8b693c" />
            <path
              d="M99 24 V126 A14 14 0 0 0 127 126 V24"
              fill="#f8fafc"
              stroke="#334155"
              strokeWidth="2.4"
            />
            <path
              d="M101 76 V125 A12 12 0 0 0 125 125 V76 Z"
              fill={tubeColor}
            />
            <rect x="95" y="21" width="36" height="4" rx="2" fill="#475569" />
            <rect x="172" y="102" width="128" height="7" rx="2" fill="#9a7444" />
            <rect x="180" y="109" width="7" height="34" fill="#8b693c" />
            <rect x="285" y="109" width="7" height="34" fill="#8b693c" />
          </svg>

          <div style={{ padding: "8px 14px 12px", background: "#f7f5f0" }}>
            <div
              style={{
                fontWeight: 700,
                fontSize: "0.8rem",
                color: "var(--ink)",
                marginBottom: 8,
              }}
            >
              {sample}
            </div>
            <div
              style={{
                background: "#ffffff",
                border: "1px solid var(--line)",
                borderRadius: 10,
                padding: "9px 12px",
                fontSize: "0.84rem",
                color: "var(--ink)",
              }}
            >
              {resultText}
            </div>
          </div>
        </div>
      </div>

      {/* Controls Card: Test the samples (Exact Screenshot 6) */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: 16,
          padding: 16,
          display: "grid",
          gap: 14,
        }}
      >
        <div>
          <span
            style={{
              display: "inline-block",
              background: "var(--lavender-soft)",
              color: "#6d28d9",
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: "0.74rem",
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            {t.testTheSamples}
          </span>
          <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.5, color: "var(--ink)" }}>
            Test foods for starch, reducing sugar, protein and fat. Water is the control.
          </p>
        </div>

        {/* 1 · Sample Chips */}
        <div>
          <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 8 }}>
            1 · Sample
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {FOOD_TEST_SAMPLES.map((s) => {
              const active = s === sample;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    dispatch({ type: "select_food_sample", sample: s });
                    onRecordTrial();
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "7px 12px",
                    borderRadius: 999,
                    border: active ? "1.5px solid var(--emerald)" : "1px solid var(--line)",
                    background: active ? "var(--emerald-soft)" : "var(--surface)",
                    color: "var(--ink)",
                    fontSize: "0.8rem",
                    fontWeight: active ? 700 : 500,
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      background:
                        s === "Groundnuts (crushed)"
                          ? "#e7d3b0"
                          : s === "Pineapple juice"
                            ? "#fde68a"
                            : "#e5e7eb",
                      border: "1px solid #cbd5e1",
                      flexShrink: 0,
                    }}
                  />
                  <span>{s}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2 · Reagent Chips */}
        <div>
          <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 8 }}>
            2 · Reagent
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {FOOD_TEST_REAGENTS.map((r) => {
              const active = r.name === reagent;
              return (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => {
                    dispatch({ type: "select_food_reagent", reagent: r.name });
                    onRecordTrial();
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "7px 12px",
                    borderRadius: 999,
                    border: active ? "1.5px solid var(--emerald)" : "1px solid var(--line)",
                    background: active ? "var(--emerald-soft)" : "var(--surface)",
                    color: "var(--ink)",
                    fontSize: "0.8rem",
                    fontWeight: active ? 700 : 500,
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      background: r.dotColor,
                      flexShrink: 0,
                    }}
                  />
                  <span>{r.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
