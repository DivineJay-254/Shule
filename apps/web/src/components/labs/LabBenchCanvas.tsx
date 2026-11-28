"use client";

import React, { useEffect, useRef, useState } from "react";
import type { ExperimentSpec, LabBenchState } from "@shule/shared";

type Props = {
  experiment: ExperimentSpec;
  state: LabBenchState;
  viewMode: "2d" | "3d";
  showMeniscusLoupe: boolean;
  lowDataMode?: boolean;
  reducedMotion?: boolean;
  onSwirlFlask?: () => void;
  onMoveMagnet?: (pos: number) => void;
};

export default function LabBenchCanvas({
  experiment,
  state,
  viewMode,
  showMeniscusLoupe,
  lowDataMode = false,
  reducedMotion = false,
  onSwirlFlask,
  onMoveMagnet,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [orbitYaw, setOrbitYaw] = useState<number>(0.42);
  const [orbitPitch, setOrbitPitch] = useState<number>(0.24);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  // Render smooth 2D / 3D Canvas bench (throttled in low-data / reduced-motion mode)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const liteMode = lowDataMode || reducedMotion;
    let rafId = 0;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let tick = 0;

    const drawFrame = () => {
      tick += liteMode ? 0 : 0.04;
      const dpr = liteMode
        ? 1
        : typeof window !== "undefined"
          ? Math.min(window.devicePixelRatio || 1, 2)
          : 1;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(260, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Background bench
      ctx.fillStyle = viewMode === "3d" ? "#0f1916" : "#f4f7f5";
      ctx.fillRect(0, 0, w, h);

      // Subtle bench grid (skip in low-data mode to reduce draw calls)
      if (!lowDataMode) {
        ctx.strokeStyle = viewMode === "3d" ? "rgba(148, 179, 166, 0.12)" : "rgba(21, 102, 78, 0.06)";
        ctx.lineWidth = 1;
        const step = 28;
        for (let x = 0; x < w; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      }

      // Bench tabletop surface
      const benchY = h * 0.78;
      ctx.fillStyle = viewMode === "3d" ? "#192823" : "#e5ece7";
      ctx.fillRect(0, benchY, w, h - benchY);
      ctx.strokeStyle = viewMode === "3d" ? "#2e463e" : "#c7d6cc";
      ctx.beginPath();
      ctx.moveTo(0, benchY);
      ctx.lineTo(w, benchY);
      ctx.stroke();

      const engine = experiment.config.engine;
      const is3d = viewMode === "3d";
      const yawOffset = is3d ? Math.sin(orbitYaw) * 26 : 0;
      const pitchScale = is3d ? 0.25 + Math.max(0.08, orbitPitch) * 0.35 : 0.14;

      if (engine === "titration") {
        drawTitrationBench(ctx, w, h, benchY, experiment, state, tick, is3d, yawOffset, pitchScale, showMeniscusLoupe);
      } else if (engine === "thermal") {
        drawThermalBench(ctx, w, h, benchY, experiment, state, tick, is3d, yawOffset, pitchScale);
      } else if (engine === "circuit") {
        drawCircuitBench(ctx, w, h, benchY, experiment, state, tick, is3d, yawOffset);
      } else if (engine === "electromagnetism") {
        drawMagnetBench(ctx, w, h, benchY, experiment, state, tick, is3d, yawOffset);
      } else {
        drawOsmosisBench(ctx, w, h, benchY, experiment, state, tick, is3d, yawOffset, pitchScale);
      }
    };

    if (liteMode) {
      drawFrame();
      intervalId = setInterval(drawFrame, 600);
      return () => {
        if (intervalId) clearInterval(intervalId);
      };
    }

    const renderLoop = () => {
      drawFrame();
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [experiment, state, viewMode, showMeniscusLoupe, lowDataMode, reducedMotion, orbitYaw, orbitPitch]);

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    if (experiment.config.engine === "electromagnetism" && onMoveMagnet) {
      const rect = e.currentTarget.getBoundingClientRect();
      const norm = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      onMoveMagnet(Math.max(-1, Math.min(1, norm * 1.15)));
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragRef.current.active) return;
    if (viewMode === "3d" && experiment.config.engine !== "electromagnetism") {
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      dragRef.current.x = e.clientX;
      dragRef.current.y = e.clientY;
      setOrbitYaw((y) => Math.max(-1.1, Math.min(1.1, y + dx * 0.008)));
      setOrbitPitch((p) => Math.max(0.05, Math.min(0.65, p + dy * 0.006)));
    } else if (experiment.config.engine === "electromagnetism" && onMoveMagnet) {
      const rect = e.currentTarget.getBoundingClientRect();
      const norm = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      onMoveMagnet(Math.max(-1, Math.min(1, norm * 1.15)));
    }
  }

  function handlePointerUp() {
    dragRef.current.active = false;
  }

  return (
    <div style={{ position: "relative" }}>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={() => {
          if (experiment.config.engine === "titration" && onSwirlFlask) {
            onSwirlFlask();
          }
        }}
        style={{
          width: "100%",
          height: 330,
          borderRadius: 12,
          border: "1px solid var(--line)",
          display: "block",
          cursor:
            experiment.config.engine === "electromagnetism"
              ? "ew-resize"
              : viewMode === "3d"
                ? "grab"
                : experiment.config.engine === "titration"
                  ? "pointer"
                  : "default",
          touchAction: "none",
        }}
        aria-label={`${experiment.title} ${viewMode.toUpperCase()} interactive bench`}
      />

      {viewMode === "3d" && (
        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: 12,
            right: 12,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pointerEvents: "none",
            color: "#cbd5e1",
            fontSize: "0.75rem",
          }}
        >
          <span>3D Spatial Bench · Drag canvas to orbit camera</span>
          <span className="mono">
            yaw {Math.round(orbitYaw * 57)}° · pitch {Math.round(orbitPitch * 57)}°
          </span>
        </div>
      )}
    </div>
  );
}

function drawTitrationBench(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  benchY: number,
  exp: ExperimentSpec,
  s: LabBenchState,
  tick: number,
  is3d: boolean,
  yawOffset: number,
  pitchScale: number,
  showLoupe: boolean
) {
  const cx = w * 0.45 + yawOffset * 0.4;
  const fg = is3d ? "#e2e8f0" : "#1f352e";
  const glassStroke = is3d ? "#94a3b8" : "#5e796e";

  // Retort stand rod & base
  ctx.fillStyle = is3d ? "#334155" : "#64748b";
  ctx.fillRect(cx - 110, benchY - 12, 130, 12);
  ctx.fillRect(cx - 95, 24, 7, benchY - 24);
  ctx.fillRect(cx - 95, 68, 95, 5); // clamp arm

  // Burette body
  const buretteX = cx - 10;
  const buretteW = 20;
  const buretteTop = 26;
  const buretteH = 140;
  ctx.strokeStyle = glassStroke;
  ctx.lineWidth = 2;
  ctx.fillStyle = is3d ? "rgba(148,163,184,0.12)" : "rgba(255,255,255,0.75)";
  ctx.fillRect(buretteX, buretteTop, buretteW, buretteH);
  ctx.strokeRect(buretteX, buretteTop, buretteW, buretteH);

  // Titrant liquid remaining in burette (0 mL at top -> 50 mL at bottom)
  const fillFraction = Math.max(0, 1 - s.buretteLevelMl / 50);
  const liqH = buretteH * 0.86 * fillFraction;
  const liqTop = buretteTop + buretteH * 0.9 - liqH;
  ctx.fillStyle = is3d ? "rgba(56, 189, 248, 0.48)" : "rgba(14, 165, 233, 0.25)";
  ctx.fillRect(buretteX + 2, liqTop, buretteW - 4, liqH);

  // Curved meniscus line
  ctx.strokeStyle = "#0284c7";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(buretteX + 2, liqTop);
  ctx.quadraticCurveTo(buretteX + buretteW / 2, liqTop + 4, buretteX + buretteW - 2, liqTop);
  ctx.stroke();

  // Graduations
  ctx.strokeStyle = is3d ? "#64748b" : "#94a3b8";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 10; i++) {
    const gy = buretteTop + 12 + (i * (buretteH - 24)) / 10;
    ctx.beginPath();
    ctx.moveTo(buretteX, gy);
    ctx.lineTo(buretteX + (i % 2 === 0 ? 8 : 5), gy);
    ctx.stroke();
  }

  // Stopcock & nozzle
  ctx.fillStyle = "#15664e";
  ctx.fillRect(buretteX + 6, buretteTop + buretteH, 8, 18);
  ctx.fillRect(buretteX - 4, buretteTop + buretteH + 5, 28, 6);

  // Falling drop animation right after dispensing
  if (s.transientSwirlColorStrength > 0.72) {
    const dropY = buretteTop + buretteH + 18 + ((tick * 35) % 34);
    ctx.fillStyle = exp.config.indicatorEndpointColor ?? "#f472b6";
    ctx.beginPath();
    ctx.arc(cx, dropY, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Conical Flask on White Tile
  ctx.fillStyle = is3d ? "#e2e8f0" : "#ffffff";
  ctx.fillRect(cx - 56, benchY - 6, 112, 6);

  const swirlShake = s.swirlIntensity > 0.05 ? Math.sin(tick * 7) * 5 * s.swirlIntensity : 0;
  const fx = cx + swirlShake;
  const flaskTopY = benchY - 94;
  const flaskBotY = benchY - 7;

  // Bulk liquid color based on endpoint state
  let bulkColor = exp.config.indicatorAcidColor ?? "#f1f5f9";
  if (s.endpointState === "endpoint") {
    bulkColor = exp.config.indicatorEndpointColor ?? "#f9a8d4";
  } else if (s.endpointState === "overshot") {
    bulkColor = exp.config.indicatorOvershootColor ?? "#db2777";
  }

  // Flask liquid fill
  const hasLiquid = s.analyteAddedToFlask || s.titrantAddedMl > 0;
  if (hasLiquid) {
    const volRatio = Math.min(0.75, 0.32 + (s.titrantAddedMl / 50) * 0.35);
    const liqTopY = flaskBotY - (flaskBotY - flaskTopY) * volRatio;
    const halfTopW = 14 + (1 - volRatio) * 14;
    ctx.fillStyle = bulkColor;
    ctx.beginPath();
    ctx.moveTo(fx - halfTopW, liqTopY);
    ctx.lineTo(fx + halfTopW, liqTopY);
    ctx.lineTo(fx + 42, flaskBotY);
    ctx.lineTo(fx - 42, flaskBotY);
    ctx.closePath();
    ctx.fill();

    // Transient swirling plume inside the flask before mixing finishes
    if (s.transientSwirlColorStrength > 0.04) {
      const swirlColor =
        s.endpointState === "overshot"
          ? exp.config.indicatorOvershootColor ?? "#db2777"
          : exp.config.indicatorEndpointColor ?? "#f472b6";
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, s.transientSwirlColorStrength);
      ctx.fillStyle = swirlColor;
      const plumeX = fx + Math.sin(tick * 3.2) * (10 + s.swirlIntensity * 10);
      const plumeY = liqTopY + 18 + Math.cos(tick * 2.5) * 4;
      ctx.beginPath();
      ctx.ellipse(plumeX, plumeY, 16, 9, Math.sin(tick) * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Un-rinsed / residual droplets inside flask
  if (s.residualDropletsMl > 0 || s.vesselCleanState === "unrinsed" || s.vesselCleanState === "contaminated") {
    ctx.fillStyle = s.vesselCleanState === "contaminated" ? "#f43f5e" : "#94a3b8";
    for (let i = 0; i < 6; i++) {
      const dx = fx - 24 + ((i * 11) % 48);
      const dy = flaskTopY + 32 + ((i * 17) % 44);
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Flask outline + 3D elliptical base rim
  ctx.strokeStyle = glassStroke;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(fx - 12, flaskTopY);
  ctx.lineTo(fx - 12, flaskTopY + 24);
  ctx.lineTo(fx - 43, flaskBotY);
  ctx.lineTo(fx + 43, flaskBotY);
  ctx.lineTo(fx + 12, flaskTopY + 24);
  ctx.lineTo(fx + 12, flaskTopY);
  ctx.stroke();

  if (is3d) {
    ctx.beginPath();
    ctx.ellipse(fx, flaskBotY, 43, 8 * pitchScale * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Status labels on stage
  ctx.fillStyle = fg;
  ctx.font = "600 12px sans-serif";
  ctx.fillText(
    `Flask: ${s.vesselCleanState.replace("_", " ")} (${s.residualDropletsMl.toFixed(2)} mL residue)`,
    16,
    24
  );
  ctx.fillText(
    `Burette: ${s.buretteLevelMl.toFixed(2)} mL · pH ${s.currentPh.toFixed(2)}`,
    16,
    42
  );

  // Meniscus inspection loupe
  if (showLoupe) {
    const lx = w - 82;
    const ly = 78;
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, 52, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#15664e";
    ctx.stroke();
    ctx.clip();

    // Magnified burette scale
    ctx.strokeStyle = "#cbd5e1";
    ctx.fillStyle = "#475569";
    ctx.font = "600 10px monospace";
    const baseVal = Math.floor(s.buretteLevelMl);
    for (let k = -2; k <= 2; k++) {
      const tickVal = baseVal + k * 0.5;
      if (tickVal < 0 || tickVal > 50) continue;
      const ty = ly + (tickVal - s.buretteLevelMl) * 28;
      ctx.beginPath();
      ctx.moveTo(lx - 26, ty);
      ctx.lineTo(lx + 10, ty);
      ctx.stroke();
      ctx.fillText(tickVal.toFixed(1), lx + 14, ty + 3);
    }

    // Meniscus curve at exact center
    ctx.fillStyle = "rgba(14, 165, 233, 0.25)";
    ctx.fillRect(lx - 32, ly, 64, 56);
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(lx - 32, ly - 5);
    ctx.quadraticCurveTo(lx, ly + 4, lx + 32, ly - 5);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = fg;
    ctx.font = "600 11px monospace";
    ctx.fillText(`Meniscus: ${s.buretteLevelMl.toFixed(2)} mL`, lx - 56, ly + 68);
  }
}

function drawThermalBench(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  benchY: number,
  exp: ExperimentSpec,
  s: LabBenchState,
  tick: number,
  is3d: boolean,
  yawOffset: number,
  pitchScale: number
) {
  const cx = w * 0.48 + yawOffset * 0.4;
  const fg = is3d ? "#e2e8f0" : "#1f352e";
  const glassStroke = is3d ? "#94a3b8" : "#5e796e";

  // Tripod / heater stand
  const standTop = benchY - 46;
  ctx.fillStyle = is3d ? "#334155" : "#475569";
  ctx.fillRect(cx - 58, standTop, 116, 6);
  ctx.fillRect(cx - 52, standTop + 6, 6, 40);
  ctx.fillRect(cx + 46, standTop + 6, 6, 40);

  // Ice bath tray if active
  if (s.iceBathActive) {
    ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 2;
    ctx.fillRect(cx - 66, standTop - 36, 132, 36);
    ctx.strokeRect(cx - 66, standTop - 36, 132, 36);
  }

  // Heating flame / element
  if (s.heaterPowerW > 0) {
    const flameRatio = s.heaterPowerW / 600;
    const flameH = 14 + flameRatio * 24 + Math.sin(tick * 8) * 3;
    ctx.fillStyle = flameRatio > 0.65 ? "#38bdf8" : "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(cx - 14 * flameRatio - 4, benchY);
    ctx.quadraticCurveTo(cx, benchY - flameH, cx + 14 * flameRatio + 4, benchY);
    ctx.fill();
  }

  // Beaker
  const bkW = 104;
  const bkH = 128;
  const bkX = cx - bkW / 2;
  const bkY = standTop - bkH;

  // Boiled dry scorch glow
  if (s.phaseState === "boiled_dry") {
    ctx.fillStyle = "rgba(220, 38, 38, 0.25)";
    ctx.fillRect(bkX, bkY, bkW, bkH);
  }

  // Liquid fill
  const fillFrac = Math.min(1, s.liquidVolumeMl / 120);
  const liqH = bkH * fillFrac;
  const liqTop = bkY + bkH - liqH;
  if (s.liquidVolumeMl > 0) {
    ctx.fillStyle =
      s.temperatureC > 85
        ? "rgba(245, 158, 11, 0.26)"
        : "rgba(14, 165, 233, 0.28)";
    ctx.fillRect(bkX + 2, liqTop, bkW - 4, liqH - 2);

    // Convection / boiling bubbles
    const bubbleCount =
      s.phaseState === "boiling_plateau"
        ? 18
        : s.heaterPowerW > 120 && s.temperatureC > 50
          ? 7
          : 0;
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < bubbleCount; i++) {
      const bx = bkX + 12 + ((i * 23) % (bkW - 24));
      const travel = ((tick * (22 + i * 3)) % Math.max(12, liqH - 6));
      const by = bkY + bkH - 6 - travel;
      ctx.beginPath();
      ctx.arc(bx, by, s.phaseState === "boiling_plateau" ? 3.2 : 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Beaker outline
  ctx.strokeStyle = s.phaseState === "boiled_dry" ? "#dc2626" : glassStroke;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(bkX, bkY);
  ctx.lineTo(bkX, bkY + bkH);
  ctx.lineTo(bkX + bkW, bkY + bkH);
  ctx.lineTo(bkX + bkW, bkY);
  ctx.stroke();

  if (is3d) {
    ctx.beginPath();
    ctx.ellipse(cx, bkY, bkW / 2, 12 * pitchScale * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Thermometer stem & bulb
  const thermX = cx + 18;
  ctx.strokeStyle = is3d ? "#e2e8f0" : "#334155";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(thermX, bkY - 34);
  ctx.lineTo(thermX, bkY + bkH - 18);
  ctx.stroke();

  const tempFrac = Math.max(0, Math.min(1, s.temperatureC / 140));
  ctx.strokeStyle = s.temperatureC > 105 ? "#dc2626" : "#ef4444";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(thermX, bkY + bkH - 18);
  ctx.lineTo(thermX, bkY + bkH - 18 - tempFrac * 120);
  ctx.stroke();

  // Stirring rod
  const stirX = cx - 22 + (s.stirringActive ? Math.sin(tick * 6) * 14 : 0);
  ctx.strokeStyle = "#0284c7";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(stirX, bkY - 26);
  ctx.lineTo(stirX, bkY + bkH - 12);
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = "600 12px sans-serif";
  ctx.fillText(
    `Phase: ${s.phaseState.replace("_", " ")} · Temp: ${s.temperatureC.toFixed(1)} °C`,
    16,
    24
  );
  ctx.fillText(
    `Liquid: ${s.liquidVolumeMl.toFixed(1)} mL · Burner: ${s.heaterPowerW} W`,
    16,
    42
  );
}

function drawCircuitBench(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  benchY: number,
  exp: ExperimentSpec,
  s: LabBenchState,
  tick: number,
  is3d: boolean,
  yawOffset: number
) {
  const cx = w * 0.5 + yawOffset * 0.3;
  const cy = h * 0.44;
  const fg = is3d ? "#e2e8f0" : "#1f352e";

  const left = cx - 120;
  const right = cx + 120;
  const top = cy - 66;
  const bot = cy + 66;

  // Circuit loop wires
  ctx.strokeStyle = s.overloadTripped ? "#dc2626" : s.circuitClosed ? "#15664e" : "#64748b";
  ctx.lineWidth = 3;
  ctx.strokeRect(left, top, right - left, bot - top);

  // Moving electron flow dots when closed
  if (s.circuitClosed && s.measuredCurrentA > 0.02) {
    const speed = Math.min(4, s.measuredCurrentA * 1.4);
    ctx.fillStyle = "#06b6d4";
    for (let i = 0; i < 8; i++) {
      const p = ((tick * speed * 0.2 + i / 8) % 1) * 4;
      let ex = left;
      let ey = top;
      if (p < 1) {
        ex = left + p * (right - left);
        ey = top;
      } else if (p < 2) {
        ex = right;
        ey = top + (p - 1) * (bot - top);
      } else if (p < 3) {
        ex = right - (p - 2) * (right - left);
        ey = bot;
      } else {
        ex = left;
        ey = bot - (p - 3) * (bot - top);
      }
      ctx.beginPath();
      ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // DC Supply block (left)
  ctx.fillStyle = is3d ? "#1e293b" : "#ffffff";
  ctx.fillRect(left - 28, cy - 26, 56, 52);
  ctx.strokeStyle = "#0284c7";
  ctx.strokeRect(left - 28, cy - 26, 56, 52);
  ctx.fillStyle = fg;
  ctx.font = "700 12px monospace";
  ctx.fillText(`${s.supplyVoltageV.toFixed(1)}V`, left - 18, cy + 4);

  // Test Resistor with thermal glow (top)
  const heatRatio = Math.max(0, Math.min(1, (s.componentTempC - 25) / 80));
  ctx.fillStyle =
    heatRatio > 0.55
      ? "rgba(220, 38, 38, 0.85)"
      : heatRatio > 0.25
        ? "rgba(245, 158, 11, 0.75)"
        : is3d
          ? "#334155"
          : "#cbd5e1";
  ctx.fillRect(cx - 42, top - 14, 84, 28);
  ctx.strokeStyle = fg;
  ctx.strokeRect(cx - 42, top - 14, 84, 28);
  ctx.fillStyle = heatRatio > 0.35 ? "#ffffff" : fg;
  ctx.fillText(`${Math.round(s.componentTempC)}°C`, cx - 16, top + 4);

  // Ammeter dial (right)
  drawMeterDial(ctx, right, cy, "A", s.measuredCurrentA, exp.config.maxSafeCurrentA ?? 1.5, is3d);
  // Voltmeter dial (bottom)
  drawMeterDial(ctx, cx, bot, "V", s.measuredVoltageV, 12, is3d);

  // Fuse status label
  ctx.fillStyle = s.overloadTripped ? "#ef4444" : fg;
  ctx.font = "600 12px sans-serif";
  ctx.fillText(
    s.overloadTripped
      ? "✖ FUSE TRIPPED — Reset fuse after raising resistance"
      : s.circuitClosed
        ? `● Circuit closed · Current ${s.measuredCurrentA.toFixed(2)} A`
        : "Switch open · Adjust voltage and rheostat before closing",
    16,
    24
  );
}

function drawMeterDial(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  unit: string,
  val: number,
  maxVal: number,
  is3d: boolean
) {
  ctx.fillStyle = is3d ? "#0f172a" : "#ffffff";
  ctx.beginPath();
  ctx.arc(x, y, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#15664e";
  ctx.lineWidth = 2;
  ctx.stroke();

  const ratio = Math.max(0, Math.min(1.15, val / Math.max(0.1, maxVal)));
  const angle = -Math.PI * 0.85 + ratio * Math.PI * 0.7;
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 6);
  ctx.lineTo(x + Math.cos(angle) * 20, y + 6 + Math.sin(angle) * 20);
  ctx.stroke();

  ctx.fillStyle = is3d ? "#f8fafc" : "#13201c";
  ctx.font = "700 10px monospace";
  ctx.fillText(`${val.toFixed(2)}${unit}`, x - 18, y + 20);
}

function drawMagnetBench(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  benchY: number,
  exp: ExperimentSpec,
  s: LabBenchState,
  tick: number,
  is3d: boolean,
  yawOffset: number
) {
  const cx = w * 0.5 + yawOffset * 0.3;
  const cy = h * 0.45;
  const fg = is3d ? "#e2e8f0" : "#1f352e";

  // Iron core if inserted
  if (s.ironCoreInserted) {
    ctx.fillStyle = "#64748b";
    ctx.fillRect(cx - 56, cy - 16, 112, 32);
  }

  // Solenoid turns
  const turnsVis = Math.max(5, Math.round(s.coilTurns / 16));
  ctx.strokeStyle = "#d97706";
  ctx.lineWidth = 3;
  for (let i = 0; i < turnsVis; i++) {
    const tx = cx - 48 + (i * 96) / Math.max(1, turnsVis - 1);
    ctx.beginPath();
    ctx.ellipse(tx, cy, 8, 36, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Moving Bar Magnet
  const mx = cx + s.magnetPosition * 110;
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(mx - 36, cy - 12, 36, 24);
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(mx, cy - 12, 36, 24);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 11px monospace";
  ctx.fillText("N", mx - 24, cy + 4);
  ctx.fillText("S", mx + 14, cy + 4);

  // Magnetic flux lines
  ctx.strokeStyle = "rgba(6, 182, 212, 0.45)";
  ctx.lineWidth = 1.4;
  for (let r = 1; r <= 3; r++) {
    ctx.beginPath();
    ctx.ellipse(mx, cy, 40 + r * 18, 16 + r * 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = fg;
  ctx.font = "600 12px sans-serif";
  ctx.fillText(
    `Drag horizontally to sweep magnet · Turns: ${s.coilTurns} · Core: ${s.ironCoreInserted ? "Soft Iron" : "Air"}`,
    16,
    24
  );
  ctx.fillText(
    `Gaussmeter: ${s.magneticFieldMt.toFixed(1)} mT · Induced EMF: ${s.inducedEmfMv.toFixed(1)} mV`,
    16,
    42
  );
}

function drawOsmosisBench(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  benchY: number,
  exp: ExperimentSpec,
  s: LabBenchState,
  tick: number,
  is3d: boolean,
  yawOffset: number,
  pitchScale: number
) {
  const cx = w * 0.48 + yawOffset * 0.3;
  const fg = is3d ? "#e2e8f0" : "#1f352e";

  // Beaker bath
  const bkW = 140;
  const bkH = 128;
  const bkX = cx - bkW / 2;
  const bkY = benchY - bkH - 6;

  ctx.fillStyle = "rgba(14, 165, 233, 0.16)";
  ctx.fillRect(bkX + 2, bkY + 26, bkW - 4, bkH - 28);
  ctx.strokeStyle = is3d ? "#94a3b8" : "#5e796e";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(bkX, bkY);
  ctx.lineTo(bkX, bkY + bkH);
  ctx.lineTo(bkX + bkW, bkY + bkH);
  ctx.lineTo(bkX + bkW, bkY);
  ctx.stroke();

  if (is3d) {
    ctx.beginPath();
    ctx.ellipse(cx, bkY, bkW / 2, 10 * pitchScale * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Tissue / Plant Cell Vacuole visual inside beaker
  const turgorScale = 0.55 + (s.turgorPercent / 100) * 0.45;
  const cellW = 72;
  const cellH = 48;
  const cy = bkY + 76;

  // Rigid cell wall
  ctx.strokeStyle = "#15803d";
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - cellW / 2, cy - cellH / 2, cellW, cellH);

  // Plasma membrane & vacuole shrinking/swelling smoothly
  ctx.fillStyle = s.osmosisState === "plasmolysed" ? "#fde047" : "#4ade80";
  const innerW = cellW * 0.88 * turgorScale;
  const innerH = cellH * 0.84 * turgorScale;
  ctx.beginPath();
  ctx.roundRect(cx - innerW / 2, cy - innerH / 2, innerW, innerH, 8);
  ctx.fill();

  ctx.fillStyle = fg;
  ctx.font = "600 12px sans-serif";
  ctx.fillText(
    `Bath: ${s.externalSolutionMolarity.toFixed(2)} mol/L · Cell State: ${s.osmosisState.toUpperCase()}`,
    16,
    24
  );
  ctx.fillText(
    `Mass: ${s.sampleMassG.toFixed(2)} g · Turgor: ${s.turgorPercent.toFixed(0)}%`,
    16,
    42
  );
}
