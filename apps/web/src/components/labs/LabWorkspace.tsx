"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  applyLabAction,
  buildLabReportSnapshot,
  computeTrialSummary,
  createInitialBenchState,
  evaluatePracticalReportFeedback,
  getPrimaryReading,
  getSecondaryReading,
  KCSE_SKILL_LABELS,
  resetGlasswareForNextTrial,
  stepLabSimulation,
  translateSubjectName,
  type ExperimentSpec,
  type KcsePastPracticalScenario,
  type LabAction,
  type LabBenchState,
  type LabReportSnapshot,
  type TrialRecord,
} from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";
import LabBenchCanvas from "./LabBenchCanvas";
import LiveTelemetryChart from "./LiveTelemetryChart";
import MagneticMaterialsBench from "./MagneticMaterialsBench";
import FoodTestsBench from "./FoodTestsBench";
import {
  AlertTriangle,
  ChevronLeft,
  CheckCircle2,
  Eye,
  FlaskConical,
  Lightbulb,
  Magnet,
  MessageSquare,
  RotateCcw,
  Save,
  ShieldAlert,
  TestTube2,
} from "lucide-react";

type Props = {
  experiment: ExperimentSpec;
  kcseScenario?: KcsePastPracticalScenario;
  onBackToCatalog: () => void;
};

type WorkspaceTab = "do_it" | "conclude" | "score";

export default function LabWorkspace({ experiment, kcseScenario, onBackToCatalog }: Props) {
  const { activeAccount, isOnline, lowDataMode, reducedMotion, language, t, submitLabReport } = useShuleStore();

  const [bench, setBench] = useState<LabBenchState>(() => createInitialBenchState(experiment));
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");
  const [showLoupe, setShowLoupe] = useState<boolean>(true);
  const [activeTrialNum, setActiveTrialNum] = useState<number>(1);
  const [trialCount, setTrialCount] = useState<number>(3);
  const [initialReading, setInitialReading] = useState<number>(0);
  const [trials, setTrials] = useState<TrialRecord[]>([]);
  const [observations, setObservations] = useState<string>("");
  const [reasoningAnswers, setReasoningAnswers] = useState<Record<string, number>>({});
  const [guideOpen, setGuideOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("do_it");
  const [submittedReport, setSubmittedReport] = useState<LabReportSnapshot | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    setBench(createInitialBenchState(experiment));
    setActiveTrialNum(1);
    setTrialCount(3);
    setInitialReading(
      experiment.config.engine === "thermal" ? experiment.config.initialTempC ?? 22 : 0
    );
    setTrials([]);
    setObservations("");
    setReasoningAnswers({});
    setSubmittedReport(null);
    setActiveTab("do_it");
  }, [experiment]);

  useEffect(() => {
    const stepMs = lowDataMode || reducedMotion ? 750 : 250;
    const dtSec = stepMs / 1000;
    const id = setInterval(() => {
      setBench((prev) => stepLabSimulation(experiment, prev, dtSec));
    }, stepMs);
    return () => clearInterval(id);
  }, [experiment, lowDataMode, reducedMotion]);

  const dispatch = (action: LabAction) => {
    setBench((prev) => applyLabAction(experiment, prev, action));
  };

  const primaryVal = getPrimaryReading(experiment, bench);
  const secondaryVal = getSecondaryReading(experiment, bench);
  const trialSummary = useMemo(() => computeTrialSummary(experiment, trials), [experiment, trials]);
  const liveFeedback = useMemo(
    () =>
      submittedReport?.feedback ??
      evaluatePracticalReportFeedback({
        exp: experiment,
        trials,
        summary: trialSummary,
        observations,
        reasoningAnswers,
        hazardsTriggered: bench.hazardsTriggered,
      }),
    [submittedReport, experiment, trials, trialSummary, observations, reasoningAnswers, bench.hazardsTriggered]
  );

  const engine = experiment.config.engine;
  const bannerBg =
    experiment.discipline === "Physics"
      ? "var(--indigo)"
      : experiment.discipline === "Biology"
        ? "var(--emerald)"
        : "var(--crimson)";

  const statusTone =
    bench.overloadTripped ||
    bench.phaseState === "boiled_dry" ||
    bench.endpointState === "overshot" ||
    bench.safetyLog.some((e) => e.severity === "failure")
      ? "failure"
      : bench.hazardsTriggered > 0 ||
          bench.vesselCleanState === "unrinsed" ||
          bench.vesselCleanState === "contaminated"
        ? "warning"
        : "nominal";

  function handleRecordTrial() {
    const isTitration = engine === "titration";
    const netPrimary = isTitration
      ? Number((primaryVal - initialReading).toFixed(2))
      : primaryVal;

    const autoAnomalous =
      bench.endpointState === "overshot" ||
      bench.overloadTripped ||
      bench.phaseState === "boiled_dry" ||
      bench.vesselCleanState === "contaminated";

    const autoReason =
      bench.endpointState === "overshot"
        ? "Overshot indicator endpoint"
        : bench.overloadTripped
          ? "Circuit fuse overload"
          : bench.phaseState === "boiled_dry"
            ? "Boiled vessel dry"
            : bench.vesselCleanState === "contaminated"
              ? "Un-rinsed contaminated glassware"
              : undefined;

    const record: TrialRecord = {
      trialNumber: activeTrialNum,
      initialReading: Number(initialReading.toFixed(2)),
      finalReading: primaryVal,
      primaryValue: netPrimary,
      secondaryValue: engine === "thermal" ? bench.elapsedSec : secondaryVal,
      unit: experiment.config.primaryUnit,
      anomalous: autoAnomalous,
      anomalyReason: autoReason,
      recordedAt: new Date().toISOString(),
      notes: bench.lastActionNote,
    };

    setTrials((prev) => {
      const others = prev.filter((t) => t.trialNumber !== activeTrialNum);
      return [...others, record].sort((a, b) => a.trialNumber - b.trialNumber);
    });
  }

  function handleResetForNextTrial() {
    const nextNum = Math.min(trialCount + 1, activeTrialNum + 1);
    if (nextNum > trialCount) setTrialCount(nextNum);
    setActiveTrialNum(nextNum);
    setBench((prev) => resetGlasswareForNextTrial(experiment, prev));
    setInitialReading(
      experiment.config.engine === "thermal" ? experiment.config.initialTempC ?? 22 : 0
    );
  }

  function toggleTrialAnomalous(trialNumber: number) {
    setTrials((prev) =>
      prev.map((t) =>
        t.trialNumber === trialNumber
          ? {
              ...t,
              anomalous: !t.anomalous,
              anomalyReason: !t.anomalous
                ? t.anomalyReason || "Marked anomalous by learner"
                : undefined,
            }
          : t
      )
    );
  }

  function updateAnomalyReason(trialNumber: number, reason: string) {
    setTrials((prev) =>
      prev.map((t) => (t.trialNumber === trialNumber ? { ...t, anomalyReason: reason } : t))
    );
  }

  const allReasoningAnswered = experiment.reasoningChecks.every(
    (q) => typeof reasoningAnswers[q.id] === "number"
  );

  async function handleSubmitReport() {
    setSubmitting(true);
    const snapshot = buildLabReportSnapshot({
      exp: experiment,
      account: activeAccount,
      trials,
      observations,
      reasoningAnswers,
      safetyLog: bench.safetyLog,
      hazardsTriggered: bench.hazardsTriggered,
      synced: false,
    });
    const res = await submitLabReport(snapshot);
    setSubmittedReport({ ...snapshot, synced: res.synced });
    setSubmitting(false);
  }

  const tutorHref = `/tutor?subject=${encodeURIComponent(
    experiment.discipline
  )}&prompt=${encodeURIComponent(
    engine === "food_tests"
      ? "Why does iodine turn starch blue-black?"
      : engine === "magnet_tray"
        ? "Why do iron, steel, and nickel stick to a magnet while copper, aluminium, and brass stay put?"
        : kcseScenario?.tutorPrompt || `Coach me on ${experiment.title} (${experiment.examPaperRef}).`
  )}`;

  return (
    <div style={{ maxWidth: 440, margin: "0 auto", paddingBottom: 96, minHeight: "100vh", background: "var(--paper)" }}>
      {/* Colored Practical Banner (Screenshots 5 & 6) */}
      <div
        style={{
          background: bannerBg,
          color: "#ffffff",
          padding: "16px 16px 18px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <button
          type="button"
          onClick={onBackToCatalog}
          aria-label="Back to virtual labs"
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            border: 0,
            background: "rgba(255,255,255,0.16)",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <ChevronLeft size={20} />
        </button>

        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: "rgba(255,255,255,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {engine === "magnet_tray" ? (
            <Magnet size={22} color="#ffffff" />
          ) : engine === "food_tests" ? (
            <TestTube2 size={22} color="#ffffff" />
          ) : (
            <FlaskConical size={22} color="#ffffff" />
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              fontSize: "1.12rem",
              fontWeight: 800,
              color: "#ffffff",
              lineHeight: 1.2,
              margin: 0,
            }}
          >
            {experiment.title}
          </h1>
          <div
            style={{
              fontSize: "0.78rem",
              color: "rgba(255,255,255,0.86)",
              marginTop: 3,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {translateSubjectName(experiment.discipline, language)} · {experiment.gradeLabel} · {experiment.subStrand}
          </div>
        </div>
      </div>

      {/* Do it | Conclude | Score Underline Tabs (Screenshots 5 & 6) */}
      <div
        className={`underline-tabs ${experiment.discipline === "Biology" ? "emerald" : ""}`}
        role="tablist"
        aria-label="Practical sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "do_it"}
          className={activeTab === "do_it" ? "active" : ""}
          onClick={() => setActiveTab("do_it")}
        >
          {t.tabDoIt}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "conclude"}
          className={activeTab === "conclude" ? "active" : ""}
          onClick={() => setActiveTab("conclude")}
        >
          {t.tabConclude}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "score"}
          className={activeTab === "score" ? "active" : ""}
          onClick={() => setActiveTab("score")}
        >
          {t.tabScore}
        </button>
      </div>

      <div style={{ padding: "14px 14px 20px", display: "grid", gap: 14 }}>
        {kcseScenario && (
          <section
            className="surface"
            style={{
              background: "var(--emerald-soft)",
              borderColor: "#b6decb",
              padding: 14,
            }}
          >
            <div className="meta-line" style={{ marginBottom: 4 }}>
              <span className="mono" style={{ fontWeight: 700, color: "var(--emerald)" }}>
                KCSE Paper {kcseScenario.paperCode}
              </span>
              <span>·</span>
              <span>{KCSE_SKILL_LABELS[kcseScenario.skill]}</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 4 }}>
              {kcseScenario.title}
            </div>
            <p className="muted" style={{ margin: 0, fontSize: "0.82rem", lineHeight: 1.45 }}>
              {kcseScenario.prompt}
            </p>
          </section>
        )}

        {/* TAB 1: DO IT */}
        {activeTab === "do_it" && (
          <>
            {engine === "magnet_tray" ? (
              <MagneticMaterialsBench
                state={bench}
                dispatch={dispatch}
                onRecordTrial={handleRecordTrial}
                activeTrialNum={activeTrialNum}
              />
            ) : engine === "food_tests" ? (
              <FoodTestsBench
                state={bench}
                dispatch={dispatch}
                onRecordTrial={handleRecordTrial}
                activeTrialNum={activeTrialNum}
              />
            ) : (
              <>
                {/* Instrument Readout + Bench Controls Strip */}
                <div
                  className="surface"
                  style={{
                    padding: "12px 14px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--muted)" }}>
                      {experiment.config.primaryInstrument}
                    </div>
                    <div className="mono" style={{ fontSize: "1.35rem", fontWeight: 800 }}>
                      {primaryVal.toFixed(2)} {experiment.config.primaryUnit}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--muted)" }}>
                      {experiment.config.secondaryInstrument}
                    </div>
                    <div className="mono" style={{ fontSize: "1.15rem", fontWeight: 700 }}>
                      {secondaryVal.toFixed(1)} {experiment.config.secondaryUnit}
                    </div>
                  </div>
                </div>

                <div className="surface" style={{ padding: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <div className="meta-line">
                      <span
                        className={
                          statusTone === "failure"
                            ? "status-failure"
                            : statusTone === "warning"
                              ? "status-warning"
                              : "status-nominal"
                        }
                      >
                        {statusTone === "failure"
                          ? "✖ Hazard / Overshoot"
                          : statusTone === "warning"
                            ? "▲ Check Apparatus"
                            : "● Nominal"}
                      </span>
                      <span>·</span>
                      <span>Trial {activeTrialNum}</span>
                    </div>

                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div className="segmented" role="group" aria-label="Bench view mode">
                        <button
                          type="button"
                          className={viewMode === "2d" ? "active" : ""}
                          onClick={() => setViewMode("2d")}
                        >
                          2D
                        </button>
                        <button
                          type="button"
                          className={viewMode === "3d" ? "active" : ""}
                          onClick={() => setViewMode("3d")}
                        >
                          3D
                        </button>
                      </div>
                      {engine === "titration" && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setShowLoupe((v) => !v)}
                        >
                          <Eye size={14} />
                          <span>{showLoupe ? "Hide meniscus" : "Meniscus"}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        aria-label="Reset bench"
                        onClick={() => setBench(createInitialBenchState(experiment))}
                      >
                        <RotateCcw size={14} />
                      </button>
                    </div>
                  </div>

                  <LabBenchCanvas
                    experiment={experiment}
                    state={bench}
                    viewMode={viewMode}
                    showMeniscusLoupe={showLoupe}
                    lowDataMode={lowDataMode}
                    reducedMotion={reducedMotion}
                    onSwirlFlask={() => dispatch({ type: "swirl" })}
                    onMoveMagnet={(pos) => dispatch({ type: "sweep_magnet", targetPosition: pos })}
                  />

                  <p className="muted" style={{ margin: "10px 0 0", fontSize: "0.84rem" }}>
                    {bench.lastActionNote}
                  </p>
                </div>

                {/* Hands-On Apparatus Deck */}
                <div className="surface" style={{ padding: 16 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <h3>Apparatus &amp; Glassware Manipulation</h3>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setGuideOpen((g) => !g)}
                    >
                      {guideOpen ? "Hide hints" : "Protocol hints"}
                    </button>
                  </div>

                  {guideOpen && (
                    <div className="surface-subtle" style={{ marginBottom: 14 }}>
                      <div style={{ fontWeight: 700, fontSize: "0.84rem", marginBottom: 4 }}>
                        {experiment.code} · {experiment.examPaperRef}
                      </div>
                      <div style={{ fontSize: "0.82rem", marginBottom: 6 }}>
                        <strong>Aim:</strong> {experiment.aim}
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: "0.82rem", color: "var(--muted)", display: "grid", gap: 4 }}>
                        {experiment.protocolHints.map((hint) => (
                          <li key={hint}>{hint}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(engine === "titration" || engine === "thermal" || engine === "osmosis") && (
                    <div style={{ marginBottom: 14, paddingBottom: 14, borderBottom: "1px solid var(--line)" }}>
                      <div className="meta-line" style={{ marginBottom: 8 }}>
                        <strong style={{ color: "var(--ink)" }}>Vessel Prep</strong>
                        <span>·</span>
                        <span>
                          {bench.vesselCleanState.replace("_", " ")} ({bench.residualDropletsMl.toFixed(2)} mL droplets)
                        </span>
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => dispatch({ type: "rinse_distilled" })}
                        >
                          Rinse with distilled H2O
                        </button>
                        {engine === "titration" && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => dispatch({ type: "rinse_reagent" })}
                          >
                            Rinse flask with analyte
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={bench.residualDropletsMl <= 0}
                          onClick={() => dispatch({ type: "drain_residue" })}
                        >
                          Drain droplets
                        </button>
                      </div>
                    </div>
                  )}

                  {engine === "titration" && (
                    <div style={{ display: "grid", gap: 12 }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={bench.analyteAddedToFlask}
                          onClick={() => dispatch({ type: "add_analyte" })}
                        >
                          Pipette 25.0 mL analyte
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => dispatch({ type: "add_indicator" })}
                        >
                          Add indicator ({bench.indicatorDrops} drops)
                        </button>
                      </div>

                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => dispatch({ type: "dispense_titrant", volumeMl: 0.1 })}
                        >
                          Dropwise +0.10 mL
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => dispatch({ type: "dispense_titrant", volumeMl: 0.5 })}
                        >
                          Slow +0.50 mL
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => dispatch({ type: "dispense_titrant", volumeMl: 2.0 })}
                        >
                          Stream +2.00 mL
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => dispatch({ type: "swirl" })}
                        >
                          Swirl flask
                        </button>
                      </div>
                    </div>
                  )}

                  {engine === "thermal" && (
                    <div style={{ display: "grid", gap: 12 }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => dispatch({ type: "fill_vessel", volumeMl: 100 })}
                        >
                          Fill 100 mL liquid
                        </button>
                        <button
                          type="button"
                          className={`btn ${bench.stirringActive ? "btn-primary" : "btn-secondary"}`}
                          onClick={() => dispatch({ type: "toggle_stirring" })}
                        >
                          {bench.stirringActive ? "Stirring: ON" : "Stirring: OFF"}
                        </button>
                        <button
                          type="button"
                          className={`btn ${bench.iceBathActive ? "btn-primary" : "btn-secondary"}`}
                          onClick={() => dispatch({ type: "toggle_ice_bath" })}
                        >
                          {bench.iceBathActive ? "Ice bath: ON" : "Ice bath: OFF"}
                        </button>
                      </div>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <label htmlFor="heater-range" style={{ fontWeight: 600, fontSize: "0.86rem" }}>
                            Heater Power
                          </label>
                          <span className="mono" style={{ fontWeight: 700 }}>{bench.heaterPowerW} W</span>
                        </div>
                        <input
                          id="heater-range"
                          type="range"
                          min={0}
                          max={600}
                          step={25}
                          value={bench.heaterPowerW}
                          onChange={(e) =>
                            dispatch({ type: "set_heater_power", watts: Number(e.target.value) })
                          }
                          style={{ width: "100%" }}
                        />
                      </div>
                    </div>
                  )}

                  {engine === "circuit" && (
                    <div style={{ display: "grid", gap: 12 }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        <button
                          type="button"
                          className={`btn ${bench.circuitClosed ? "btn-primary" : "btn-secondary"}`}
                          onClick={() => dispatch({ type: "toggle_circuit" })}
                        >
                          {bench.circuitClosed ? "Open switch" : "Close switch"}
                        </button>
                        {bench.overloadTripped && (
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => dispatch({ type: "reset_fuse" })}
                          >
                            Replace tripped fuse
                          </button>
                        )}
                      </div>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <label htmlFor="voltage-range" style={{ fontWeight: 600, fontSize: "0.86rem" }}>
                            DC Supply Voltage
                          </label>
                          <span className="mono">{bench.supplyVoltageV.toFixed(1)} V</span>
                        </div>
                        <input
                          id="voltage-range"
                          type="range"
                          min={0}
                          max={experiment.config.maxVoltageV ?? 12}
                          step={0.5}
                          value={bench.supplyVoltageV}
                          onChange={(e) =>
                            dispatch({ type: "set_voltage", volts: Number(e.target.value) })
                          }
                          style={{ width: "100%" }}
                        />
                      </div>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <label htmlFor="rheostat-range" style={{ fontWeight: 600, fontSize: "0.86rem" }}>
                            Rheostat Resistance
                          </label>
                          <span className="mono">{bench.rheostatOhm.toFixed(1)} Ω</span>
                        </div>
                        <input
                          id="rheostat-range"
                          type="range"
                          min={0.5}
                          max={50}
                          step={0.5}
                          value={bench.rheostatOhm}
                          onChange={(e) =>
                            dispatch({ type: "set_rheostat", ohms: Number(e.target.value) })
                          }
                          style={{ width: "100%" }}
                        />
                      </div>
                    </div>
                  )}

                  {engine === "electromagnetism" && (
                    <div style={{ display: "grid", gap: 12 }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        <button
                          type="button"
                          className={`btn ${bench.ironCoreInserted ? "btn-primary" : "btn-secondary"}`}
                          onClick={() => dispatch({ type: "toggle_iron_core" })}
                        >
                          {bench.ironCoreInserted ? "Soft-iron core: IN" : "Insert iron core"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() =>
                            dispatch({
                              type: "sweep_magnet",
                              targetPosition: bench.magnetPosition > 0 ? -0.8 : 0.8,
                            })
                          }
                        >
                          Sweep magnet through coil
                        </button>
                      </div>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <label htmlFor="turns-range" style={{ fontWeight: 600, fontSize: "0.86rem" }}>
                            Solenoid Turns
                          </label>
                          <span className="mono">{bench.coilTurns} turns</span>
                        </div>
                        <input
                          id="turns-range"
                          type="range"
                          min={20}
                          max={200}
                          step={10}
                          value={bench.coilTurns}
                          onChange={(e) =>
                            dispatch({ type: "set_coil_turns", turns: Number(e.target.value) })
                          }
                          style={{ width: "100%" }}
                        />
                      </div>
                    </div>
                  )}

                  {engine === "osmosis" && (
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <label htmlFor="molarity-range" style={{ fontWeight: 600, fontSize: "0.86rem" }}>
                          External Sucrose Molarity
                        </label>
                        <span className="mono">{bench.externalSolutionMolarity.toFixed(2)} mol/L</span>
                      </div>
                      <input
                        id="molarity-range"
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={bench.externalSolutionMolarity}
                        onChange={(e) =>
                          dispatch({
                            type: "set_external_molarity",
                            molarity: Number(e.target.value),
                          })
                        }
                        style={{ width: "100%" }}
                      />
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      marginTop: 14,
                      paddingTop: 12,
                      borderTop: "1px solid var(--line)",
                      flexWrap: "wrap",
                    }}
                  >
                    <button type="button" className="btn btn-primary" onClick={handleRecordTrial}>
                      <Save size={15} />
                      <span>{t.recordTrial} {activeTrialNum}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleResetForNextTrial}
                    >
                      <FlaskConical size={15} />
                      <span>{t.resetNextTrial}</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* TAB 2: CONCLUDE */}
        {activeTab === "conclude" && (
          <>
            <LiveTelemetryChart experiment={experiment} points={bench.telemetry} />

            {/* Multi-Trial Log */}
            <section className="surface">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 12,
                }}
              >
                <div>
                  <h2>{t.multiTrialTitle}</h2>
                  <p className="muted" style={{ margin: "2px 0 0", fontSize: "0.82rem" }}>
                    Flag anomalous or overshot runs before computing your clean average.
                  </p>
                </div>

                <div className="segmented" role="group" aria-label="Select active trial">
                  {Array.from({ length: trialCount }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={activeTrialNum === num ? "active" : ""}
                      onClick={() => setActiveTrialNum(num)}
                    >
                      T{num}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setTrialCount((c) => c + 1);
                      setActiveTrialNum(trialCount + 1);
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid-3" style={{ marginBottom: 14 }}>
                <div className="surface-subtle" style={{ padding: 12 }}>
                  <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--muted)" }}>
                    Clean Avg ({trialSummary.validTrials}/{trialSummary.totalTrials})
                  </div>
                  <div className="mono" style={{ fontSize: "1.15rem", fontWeight: 700, marginTop: 4 }}>
                    {trialSummary.cleanAverage !== null
                      ? `${trialSummary.cleanAverage.toFixed(2)} ${experiment.config.primaryUnit}`
                      : "—"}
                  </div>
                </div>

                <div className="surface-subtle" style={{ padding: 12 }}>
                  <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--muted)" }}>
                    Spread
                  </div>
                  <div className="mono" style={{ fontSize: "1.15rem", fontWeight: 700, marginTop: 4 }}>
                    {trialSummary.spreadRange !== null
                      ? `±${trialSummary.spreadRange.toFixed(2)}`
                      : "—"}
                  </div>
                </div>

                <div className="surface-subtle" style={{ padding: 12 }}>
                  <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--muted)" }}>
                    {trialSummary.derivedLabel}
                  </div>
                  <div className="mono" style={{ fontSize: "1.15rem", fontWeight: 700, marginTop: 4 }}>
                    {trialSummary.derivedValue !== null
                      ? `${trialSummary.derivedValue} ${trialSummary.derivedUnit}`
                      : "—"}
                  </div>
                </div>
              </div>

              <div className="table-wrap">
                <table className="lab-table">
                  <thead>
                    <tr>
                      <th>Trial</th>
                      <th>Measured</th>
                      <th>Status</th>
                      <th>Notes / Flag</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trials.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="muted">
                          No trials recorded yet. Complete your test in &ldquo;Do it&rdquo; and tap Record Trial.
                        </td>
                      </tr>
                    ) : (
                      trials.map((t) => (
                        <tr key={t.trialNumber} style={{ opacity: t.anomalous ? 0.72 : 1 }}>
                          <td className="mono" style={{ fontWeight: 700 }}>
                            Trial {t.trialNumber}
                          </td>
                          <td className="mono" style={{ fontWeight: 700 }}>
                            {t.primaryValue.toFixed(2)} {t.unit}
                            {engine === "titration" && (
                              <div style={{ fontSize: "0.7rem", fontWeight: 500, color: "var(--muted)" }}>
                                {t.initialReading.toFixed(2)} → {t.finalReading.toFixed(2)}
                              </div>
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`btn btn-sm ${t.anomalous ? "btn-danger" : "btn-secondary"}`}
                              onClick={() => toggleTrialAnomalous(t.trialNumber)}
                            >
                              {t.anomalous ? "✖ Anomalous" : "● Valid"}
                            </button>
                          </td>
                          <td>
                            {t.anomalous ? (
                              <input
                                className="field"
                                style={{ minHeight: 34, padding: "4px 8px", fontSize: "0.8rem" }}
                                value={t.anomalyReason ?? ""}
                                onChange={(e) => updateAnomalyReason(t.trialNumber, e.target.value)}
                                placeholder="Reason (e.g. overshot)"
                              />
                            ) : (
                              <span className="muted" style={{ fontSize: "0.8rem" }}>
                                {t.notes || "Clean run"}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Physical & Safety Diagnostics */}
            <section className="surface">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <h3>{t.safetyDiagnosticsTitle}</h3>
                <span className="mono" style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                  {bench.safetyLog.length}
                </span>
              </div>
              {bench.safetyLog.length === 0 ? (
                <p className="muted" style={{ margin: 0, fontSize: "0.84rem" }}>
                  No hazards triggered. Unexpected faults or residue errors are explained here physically.
                </p>
              ) : (
                <div style={{ display: "grid", gap: 8 }}>
                  {bench.safetyLog.map((ev) => (
                    <div
                      key={ev.id}
                      style={{
                        padding: "10px 12px",
                        borderRadius: 10,
                        border: "1px solid var(--line)",
                        background: ev.severity === "failure" ? "var(--crimson-bg)" : "var(--amber-bg)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", fontWeight: 700 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          {ev.severity === "failure" ? (
                            <ShieldAlert size={15} color="#b91c1c" />
                          ) : (
                            <AlertTriangle size={15} color="#b45309" />
                          )}
                          {ev.title}
                        </span>
                        <span className="mono" style={{ fontSize: "0.74rem" }}>
                          t={ev.timestampSec.toFixed(1)}s
                        </span>
                      </div>
                      <p style={{ margin: "4px 0 0", fontSize: "0.8rem" }}>{ev.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Observations */}
            <section className="surface">
              <label htmlFor="lab-obs" style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>
                {t.observationsTitle}
              </label>
              <textarea
                id="lab-obs"
                className="field"
                rows={4}
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="Write what changed, why, and note any anomalous runs..."
              />
            </section>
          </>
        )}

        {/* TAB 3: SCORE */}
        {activeTab === "score" && (
          <>
            <section className="surface" style={{ display: "grid", gap: 14 }}>
              <div>
                <h2>{t.postLabCheckTitle}</h2>
                <p className="muted" style={{ margin: "4px 0 0", fontSize: "0.84rem" }}>
                  Answer the questions below and submit your snapshot to earn XP.
                </p>
              </div>

              {experiment.reasoningChecks.map((q, idx) => {
                const selected = reasoningAnswers[q.id];
                return (
                  <div key={q.id} className="surface-subtle">
                    <div style={{ fontWeight: 700, fontSize: "0.88rem", marginBottom: 8 }}>
                      {idx + 1}. {q.prompt}
                    </div>
                    <div style={{ display: "grid", gap: 6 }}>
                      {q.options.map((opt, optIdx) => (
                        <label
                          key={opt}
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 8,
                            fontSize: "0.84rem",
                            cursor: "pointer",
                            padding: "4px 0",
                          }}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={selected === optIdx}
                            onChange={() =>
                              setReasoningAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            style={{ marginTop: 3 }}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    {submittedReport && (
                      <p style={{ margin: "8px 0 0", fontSize: "0.8rem", color: "var(--emerald)" }}>
                        {selected === q.correctIndex ? "Correct — " : "Explanation — "}
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}

              {submittedReport ? (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: "var(--emerald-soft)",
                    border: "1px solid #b6decb",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, color: "var(--emerald)" }}>
                    <CheckCircle2 size={18} />
                    <span>Report Snapshot Saved (+{submittedReport.xpEarned} XP)</span>
                  </div>
                  <div className="meta-line" style={{ marginTop: 6 }}>
                    <span className={submittedReport.synced ? "status-nominal" : "status-warning"}>
                      {submittedReport.synced
                        ? "● Synced to school"
                        : isOnline
                          ? "▲ Queued for sync"
                          : "▲ Offline · queued locally"}
                    </span>
                    <span>·</span>
                    <span className="mono">
                      Reasoning: {submittedReport.reasoningScore}/{submittedReport.reasoningTotal}
                    </span>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={submitting || trialSummary.validTrials < 1 || !allReasoningAnswered}
                  onClick={handleSubmitReport}
                >
                  {submitting
                    ? "Saving snapshot..."
                    : trialSummary.validTrials < 1
                      ? "Record at least 1 valid trial in Do it"
                      : !allReasoningAnswered
                        ? "Answer all reasoning questions above"
                        : t.submitReport}
                </button>
              )}
            </section>

            {/* Structured KCSE Paper 3 Report Feedback */}
            <section className="surface" style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <h3 style={{ margin: 0 }}>{t.kcseCheckTitle}</h3>
                <span
                  className={
                    liveFeedback.overallGrade === "Exemplary"
                      ? "status-nominal"
                      : liveFeedback.overallGrade === "Developing"
                        ? "status-warning"
                        : "status-failure"
                  }
                >
                  {liveFeedback.overallGrade === "Exemplary"
                    ? "● Exemplary"
                    : liveFeedback.overallGrade === "Developing"
                      ? "▲ Developing"
                      : "✖ Needs Revision"}
                </span>
              </div>

              <div className="grid-2">
                {(
                  [
                    ["1. Table Consistency", liveFeedback.tableConsistency],
                    ["2. Averages & Derived", liveFeedback.averagesAndDerived],
                    ["3. Units & Precision", liveFeedback.unitsAndSigFigs],
                    ["4. Post-Lab Reasoning", liveFeedback.postLabReasoning],
                  ] as const
                ).map(([label, check]) => (
                  <div key={label} className="surface-subtle">
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 6, marginBottom: 4 }}>
                      <strong style={{ fontSize: "0.84rem" }}>{label}</strong>
                      <span
                        className={
                          check.status === "pass"
                            ? "status-nominal"
                            : check.status === "needs_attention"
                              ? "status-warning"
                              : "status-failure"
                        }
                        style={{ fontSize: "0.76rem" }}
                      >
                        {check.status === "pass" ? "● Verified" : check.status === "needs_attention" ? "▲ Check" : "✖ Missing"}
                      </span>
                    </div>
                    <p className="muted" style={{ margin: 0, fontSize: "0.8rem" }}>{check.summary}</p>
                  </div>
                ))}
              </div>

              {liveFeedback.missedReasoningTopics.length > 0 && (
                <div
                  style={{
                    background: "var(--amber-bg)",
                    borderRadius: 10,
                    padding: "10px 12px",
                    fontSize: "0.8rem",
                    color: "var(--ink)",
                  }}
                >
                  <strong style={{ color: "var(--amber)" }}>Reasoning gap to review:</strong>{" "}
                  {liveFeedback.missedReasoningTopics[0]}
                </div>
              )}

              <Link
                href={`/tutor?mode=kcse&paper=${encodeURIComponent(
                  experiment.discipline === "Chemistry"
                    ? "233/3"
                    : experiment.discipline === "Physics"
                      ? "232/3"
                      : "231/3"
                )}&scenario=${encodeURIComponent(experiment.title)}&prompt=${encodeURIComponent(
                  liveFeedback.tutorCoachingPrompt
                )}`}
                className="btn btn-secondary btn-sm"
              >
                <MessageSquare size={14} />
                <span>{t.coachOnGaps}</span>
              </Link>
            </section>
          </>
        )}
      </div>

      {/* Floating Green "💡 Ask" Pill (Screenshots 5 & 6) */}
      <Link href={tutorHref} className="floating-ask-pill" aria-label="Ask the study help tutor">
        <Lightbulb size={16} />
        <span>{t.askPill}</span>
      </Link>
    </div>
  );
}
