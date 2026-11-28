"use client";

import React, { useRef, useState } from "react";
import { MAGNET_TRAY_OBJECTS, type LabAction, type LabBenchState } from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";

type Props = {
  state: LabBenchState;
  dispatch: (action: LabAction) => void;
  onRecordTrial: () => void;
  activeTrialNum: number;
};

export default function MagneticMaterialsBench({
  state,
  dispatch,
  onRecordTrial,
}: Props) {
  const { t } = useShuleStore();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [magnetPos, setMagnetPos] = useState<{ x: number; y: number }>({ x: 50, y: 26 });
  const [dragging, setDragging] = useState(false);

  const attached = state.magnetAttachedMaterials ?? [];
  const tested = state.magnetTestedMaterials ?? [];

  function checkHit(pctX: number, pctY: number) {
    if (pctY < 45) return;
    const count = MAGNET_TRAY_OBJECTS.length;
    MAGNET_TRAY_OBJECTS.forEach((obj, idx) => {
      const objX = 14 + (idx / (count - 1)) * 72;
      if (Math.abs(pctX - objX) < 8.5) {
        dispatch({ type: "test_magnet_material", material: obj.name });
      }
    });
  }

  function updatePointer(clientX: number, clientY: number) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pctX = Math.max(10, Math.min(90, ((clientX - rect.left) / rect.width) * 100));
    const pctY = Math.max(14, Math.min(78, ((clientY - rect.top) / rect.height) * 100));
    setMagnetPos({ x: pctX, y: pctY });
    checkHit(pctX, pctY);
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {/* Interactive Stage Card (Exact Screenshot 5) */}
      <div
        ref={stageRef}
        onPointerMove={(e) => {
          if (dragging) updatePointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: 16,
          padding: "16px 14px 12px",
          position: "relative",
          height: 245,
          overflow: "hidden",
          touchAction: "none",
          userSelect: "none",
        }}
      >
        {/* Draggable Red & Silver Horseshoe Magnet */}
        <div
          role="slider"
          aria-label="Draggable horseshoe magnet"
          aria-valuenow={Math.round(magnetPos.x)}
          tabIndex={0}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            setDragging(true);
            updatePointer(e.clientX, e.clientY);
          }}
          style={{
            position: "absolute",
            left: `${magnetPos.x}%`,
            top: `${magnetPos.y}%`,
            transform: "translate(-50%, -50%)",
            cursor: dragging ? "grabbing" : "grab",
            zIndex: 10,
            width: 66,
            height: 66,
            borderRadius: 999,
            background: "rgba(255,255,255,0.95)",
            boxShadow: "0 4px 14px rgba(15, 23, 42, 0.14)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="44" height="44" viewBox="0 0 46 46">
            <path
              d="M11 33 V19 A12 12 0 0 1 35 19 V33"
              fill="none"
              stroke="#dc2626"
              strokeWidth="8"
              strokeLinecap="butt"
            />
            <rect x="7" y="29" width="8" height="9" rx="1.5" fill="#cbd5e1" />
            <rect x="31" y="29" width="8" height="9" rx="1.5" fill="#cbd5e1" />
          </svg>
        </div>

        {/* Attached Magnetic Discs Floating Under Magnet */}
        {attached.length > 0 && (
          <div
            style={{
              position: "absolute",
              left: `${magnetPos.x}%`,
              top: `${Math.min(82, magnetPos.y + 18)}%`,
              transform: "translate(-50%, -50%)",
              display: "flex",
              gap: 4,
              zIndex: 9,
              pointerEvents: "none",
            }}
          >
            {attached.map((name) => {
              const obj = MAGNET_TRAY_OBJECTS.find((m) => m.name === name)!;
              return (
                <div
                  key={name}
                  style={{
                    width: 22,
                    height: 11,
                    borderRadius: 999,
                    background: obj.fill,
                    border: "1.5px solid #334155",
                  }}
                  title={`${name} stuck to magnet`}
                />
              );
            })}
          </div>
        )}

        {/* Object Labels + Tan Tray */}
        <div
          style={{
            position: "absolute",
            left: 14,
            right: 14,
            bottom: 36,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
              gap: 4,
              marginBottom: 5,
              textAlign: "center",
            }}
          >
            {MAGNET_TRAY_OBJECTS.map((obj) => (
              <span
                key={obj.name}
                style={{
                  fontSize: "0.64rem",
                  fontWeight: tested.includes(obj.name) ? 700 : 500,
                  color: tested.includes(obj.name) ? "var(--indigo)" : "var(--muted)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {obj.name}
              </span>
            ))}
          </div>

          <div
            style={{
              background: "#efe5cf",
              border: "1.5px solid #d7c9a8",
              borderRadius: 12,
              padding: "11px 6px",
              display: "grid",
              gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
              gap: 4,
              alignItems: "center",
              justifyItems: "center",
            }}
          >
            {MAGNET_TRAY_OBJECTS.map((obj, idx) => {
              const stuck = attached.includes(obj.name);
              const objX = 14 + (idx / (MAGNET_TRAY_OBJECTS.length - 1)) * 72;
              return (
                <button
                  key={obj.name}
                  type="button"
                  aria-label={`Test ${obj.name} with magnet`}
                  onClick={() => {
                    setMagnetPos({ x: objX, y: 50 });
                    dispatch({ type: "test_magnet_material", material: obj.name });
                    onRecordTrial();
                  }}
                  style={{
                    width: 28,
                    height: 14,
                    borderRadius: 999,
                    border: "1.5px solid rgba(30,41,59,0.45)",
                    background: obj.fill,
                    opacity: stuck ? 0.22 : 1,
                    cursor: "pointer",
                    transform: stuck ? "translateY(-10px)" : "none",
                    transition: "transform 180ms ease, opacity 180ms ease",
                  }}
                />
              );
            })}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 11,
            textAlign: "center",
            fontSize: "0.72rem",
            color: "var(--muted)",
          }}
        >
          tray of objects
        </div>
      </div>

      {/* Caption under stage */}
      <div style={{ textAlign: "center", fontSize: "0.8rem", color: "var(--muted)" }}>
        {state.lastActionNote || "Drag the red magnet onto each object."}
      </div>

      {/* Physics Instruction Card (Exact Screenshot 5) */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: 16,
          padding: 16,
          display: "grid",
          gap: 12,
        }}
      >
        <div>
          <span
            style={{
              display: "inline-block",
              background: "var(--indigo-soft)",
              color: "var(--indigo)",
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: "0.74rem",
              fontWeight: 700,
              marginBottom: 10,
            }}
          >
            {t.physics}
          </span>
          <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.5, color: "var(--ink)" }}>
            Drag the magnet over each object on the tray. Magnetic ones jump up and stick to it; the others stay put. Test them all.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: "100%" }}
          onClick={() => {
            setMagnetPos({ x: 50, y: 26 });
            dispatch({ type: "reset_magnet_tray" });
          }}
        >
          {t.resetBench}
        </button>
      </div>
    </div>
  );
}
