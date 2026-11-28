"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SHULE_LANGUAGES, type ShuleLanguage } from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";
import { Globe, RefreshCw, Star, Users, Wifi, WifiOff } from "lucide-react";

export default function ProfilePage() {
  const {
    accounts,
    activeAccount,
    isOnline,
    simulatedOffline,
    toggleSimulatedOffline,
    lowDataMode,
    toggleLowDataMode,
    reducedMotion,
    toggleReducedMotion,
    language,
    setLanguage,
    t,
    switchAccount,
    createStudentAccount,
    resetActiveAccountProgress,
    syncOfflineQueue,
  } = useShuleStore();

  const [newName, setNewName] = useState("");
  const [newCurriculum, setNewCurriculum] = useState<"CBC" | "8-4-4">("CBC");
  const [newGrade, setNewGrade] = useState("Grade 8");
  const [syncMsg, setSyncMsg] = useState("");

  async function handleSync() {
    const n = await syncOfflineQueue();
    setSyncMsg(n > 0 ? `Synced ${n} item(s).` : "Queue is up to date.");
  }

  return (
    <main className="student-home-wrap">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: "1.45rem" }}>{activeAccount.displayName}</h1>
          <div className="meta-line" style={{ marginTop: 4 }}>
            <span>{activeAccount.role}</span>
            <span>·</span>
            <span>{activeAccount.gradeLabel}</span>
            <span>·</span>
            <span>{activeAccount.curriculum}</span>
          </div>
        </div>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            background: "var(--amber-bg)",
            color: "var(--amber)",
            borderRadius: 999,
            padding: "6px 12px",
            fontWeight: 700,
            fontSize: "0.84rem",
          }}
        >
          <Star size={14} />
          {activeAccount.xp.toLocaleString("en-US")} XP
        </span>
      </div>

      {/* Role Shortcuts */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <Link href="/teacher" className="surface" style={{ padding: 14, display: "grid", gap: 4 }}>
          <strong style={{ color: "var(--emerald)" }}>{t.teacherPortalLink}</strong>
          <span className="muted" style={{ fontSize: "0.78rem" }}>{t.teacherPortalSub}</span>
        </Link>
        <Link href="/parent" className="surface" style={{ padding: 14, display: "grid", gap: 4 }}>
          <strong style={{ color: "var(--emerald)" }}>{t.parentViewLink}</strong>
          <span className="muted" style={{ fontSize: "0.78rem" }}>{t.parentViewSub}</span>
        </Link>
      </div>

      {/* Language Selector */}
      <section className="surface" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Globe size={16} color="#136d47" />
            <label htmlFor="profile-language-select" style={{ fontWeight: 700, fontSize: "0.98rem" }}>
              {t.languageTitle}
            </label>
          </div>
          <span className="mono" style={{ fontSize: "0.74rem", color: "var(--muted)" }}>
            {(SHULE_LANGUAGES.find((l) => l.code === language)?.dir ?? "ltr").toUpperCase()}
          </span>
        </div>
        <select
          id="profile-language-select"
          aria-label={t.languageTitle}
          className="field"
          value={language}
          onChange={(e) => setLanguage(e.target.value as ShuleLanguage)}
          style={{ marginBottom: 10 }}
        >
          {SHULE_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName} ({lang.name})
            </option>
          ))}
        </select>
        <div className="segmented" style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
          {SHULE_LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              className={language === lang.code ? "active" : ""}
              onClick={() => setLanguage(lang.code)}
            >
              {lang.nativeName}
            </button>
          ))}
        </div>
      </section>

      {/* Offline & Low-Data */}
      <section className="surface" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: "0.9rem" }}>
            {isOnline ? <Wifi size={16} color="#136d47" /> : <WifiOff size={16} color="#b86b11" />}
            <span>{isOnline ? t.onlineLabel : t.offlineModeLabel} · {activeAccount.offlineQueue.length}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!isOnline || activeAccount.offlineQueue.length === 0}
            onClick={handleSync}
          >
            <RefreshCw size={14} />
            <span>{t.syncNow}</span>
          </button>
        </div>
        {syncMsg && <p style={{ fontSize: "0.82rem", color: "var(--emerald)", margin: "0 0 10px" }}>{syncMsg}</p>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${lowDataMode ? "btn-primary" : "btn-secondary"}`}
            onClick={toggleLowDataMode}
          >
            {lowDataMode ? t.lowDataOn : t.lowDataOff}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${reducedMotion ? "btn-primary" : "btn-secondary"}`}
            onClick={toggleReducedMotion}
          >
            {reducedMotion ? t.reducedMotionOn : t.reducedMotionOff}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${simulatedOffline ? "btn-danger" : "btn-secondary"}`}
            onClick={toggleSimulatedOffline}
          >
            {simulatedOffline ? "Simulated offline: ON" : "Test offline mode"}
          </button>
        </div>
      </section>

      {/* Switch Accounts */}
      <section className="surface" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <Users size={16} color="#136d47" />
          <h3>{t.switchAccountTitle}</h3>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {accounts.map((acc) => {
            const active = acc.id === activeAccount.id;
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => switchAccount(acc.id)}
                style={{
                  textAlign: "left",
                  padding: "11px 13px",
                  borderRadius: 12,
                  border: active ? "1.5px solid #136d47" : "1px solid var(--line)",
                  background: active ? "var(--emerald-soft)" : "var(--surface)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{acc.displayName}</div>
                  <div className="meta-line">
                    <span>{acc.role}</span>
                    <span>·</span>
                    <span>{acc.gradeLabel}</span>
                    <span>·</span>
                    <span>{acc.completedExperimentIds.length} labs</span>
                  </div>
                </div>
                <span className="mono" style={{ fontWeight: 700, fontSize: "0.84rem" }}>
                  {acc.xp} XP
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Create 0 XP Account */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!newName.trim()) return;
          createStudentAccount(newName, newCurriculum, newGrade);
          setNewName("");
        }}
        className="surface"
        style={{ marginBottom: 16, display: "grid", gap: 10 }}
      >
        <h3>{t.createFreshTitle}</h3>
        <input
          className="field"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Learner full name"
        />
        <div className="grid-2">
          <select
            className="field"
            value={newCurriculum}
            onChange={(e) => {
              const c = e.target.value as "CBC" | "8-4-4";
              setNewCurriculum(c);
              setNewGrade(c === "CBC" ? "Grade 8" : "Form 3");
            }}
          >
            <option value="CBC">CBC</option>
            <option value="8-4-4">8-4-4</option>
          </select>
          <input
            className="field"
            value={newGrade}
            onChange={(e) => setNewGrade(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={!newName.trim()}>
          {t.createFreshBtn}
        </button>
      </form>

      {activeAccount.role === "student" && (
        <button type="button" className="btn btn-danger" onClick={resetActiveAccountProgress}>
          {t.resetProgressBtn}
        </button>
      )}
    </main>
  );
}
