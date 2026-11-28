"use client";

import React, { useState } from "react";
import type { ExperimentSpec, TelemetryPoint } from "@shule/shared";

type Props = {
  experiment: ExperimentSpec;
  points: TelemetryPoint[];
};

export default function LiveTelemetryChart({ experiment, points }: Props) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 480;
  const h = 175;
  const padL = 44;
  const padR = 14;
  const padT = 16;
  const padB = 26;

  const safePoints = points.length > 0 ? points : [{ t: 0, primary: 0, secondary: 0 }];
  const minT = safePoints[0].t;
  const maxT = Math.max(minT + 5, safePoints[safePoints.length - 1].t);

  const vals = safePoints.map((p) => p.primary);
  const minV = Math.min(0, ...vals);
  const maxV = Math.max(minV + 10, ...vals);

  const toX = (t: number) => padL + ((t - minT) / Math.max(0.1, maxT - minT)) * (w - padL - padR);
  const toY = (v: number) => h - padB - ((v - minV) / Math.max(0.1, maxV - minV)) * (h - padT - padB);

  const pathD = safePoints
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${toX(p.t).toFixed(1)} ${toY(p.primary).toFixed(1)}`)
    .join(" ");

  const activePoint =
    hoverIdx !== null && safePoints[hoverIdx]
      ? safePoints[hoverIdx]
      : safePoints[safePoints.length - 1];

  return (
    <div className="surface" style={{ padding: 14 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 8,
          marginBottom: 8,
          flexWrap: "wrap",
        }}
      >
        <div style={{ fontSize: "0.84rem", fontWeight: 700 }}>
          Live {experiment.config.primaryInstrument} Trace
        </div>
        <div className="mono" style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
          t={activePoint.t.toFixed(1)}s · {activePoint.primary.toFixed(2)}{" "}
          {experiment.config.primaryUnit} · {activePoint.secondary.toFixed(1)}{" "}
          {experiment.config.secondaryUnit}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        style={{ width: "100%", height: "auto", display: "block", cursor: "crosshair" }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * w;
          let best = 0;
          let bestDist = Infinity;
          safePoints.forEach((p, idx) => {
            const dist = Math.abs(toX(p.t) - relX);
            if (dist < bestDist) {
              bestDist = dist;
              best = idx;
            }
          });
          setHoverIdx(best);
        }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padT + frac * (h - padT - padB);
          const v = maxV - frac * (maxV - minV);
          return (
            <g key={frac}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#e2e8f0" strokeWidth={1} />
              <text x={4} y={y + 4} fontSize={10} fill="#64748b" fontFamily="monospace">
                {v.toFixed(0)}
              </text>
            </g>
          );
        })}

        <path d={pathD} fill="none" stroke="#15664e" strokeWidth={2.2} />

        <circle
          cx={toX(activePoint.t)}
          cy={toY(activePoint.primary)}
          r={4}
          fill="#0284c7"
          stroke="#ffffff"
          strokeWidth={1.5}
        />

        <text x={padL} y={h - 6} fontSize={10} fill="#64748b" fontFamily="monospace">
          {minT.toFixed(0)}s
        </text>
        <text x={w - 38} y={h - 6} fontSize={10} fill="#64748b" fontFamily="monospace">
          {maxT.toFixed(0)}s
        </text>
      </svg>
    </div>
  );
}
