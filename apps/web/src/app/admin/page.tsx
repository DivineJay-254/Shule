"use client";

import React from "react";
import { EXPERIMENTS_CATALOG } from "@shule/shared";
import { useShuleStore } from "@/lib/shule-store";

export default function AdminPage() {
  const { activeAccount, accounts, allStudentReports } = useShuleStore();
  const chemCount = EXPERIMENTS_CATALOG.filter((e) => e.discipline === "Chemistry").length;
  const physCount = EXPERIMENTS_CATALOG.filter((e) => e.discipline === "Physics").length;
  const bioCount = EXPERIMENTS_CATALOG.filter((e) => e.discipline === "Biology").length;

  return (
    <main className="container">
      <div className="meta-line" style={{ marginBottom: 6 }}>
        <span>Platform Administration &amp; QA</span>
        <span>·</span>
        <span>Role: {activeAccount.role}</span>
      </div>
      <h1>Manage Shule responsibly.</h1>
      <p className="muted" style={{ margin: "6px 0 22px" }}>
        Server-side role enforcement and Supabase RLS govern production writes. Below is the verified local catalog and safety telemetry overview.
      </p>

      <div className="grid-3">
        <div className="surface">
          <h3>93-Experiment Catalog</h3>
          <p className="muted" style={{ margin: "8px 0 0", fontSize: "0.9rem" }}>
            Chemistry: <strong className="mono">{chemCount}</strong> · Physics:{" "}
            <strong className="mono">{physCount}</strong> · Biology:{" "}
            <strong className="mono">{bioCount}</strong>
          </p>
        </div>
        <div className="surface">
          <h3>Registered Role Accounts</h3>
          <p className="muted" style={{ margin: "8px 0 0", fontSize: "0.9rem" }}>
            <strong className="mono">{accounts.length}</strong> active local/demo accounts with isolated per-account progress and offline sync queues.
          </p>
        </div>
        <div className="surface">
          <h3>Lab Safety &amp; Reports</h3>
          <p className="muted" style={{ margin: "8px 0 0", fontSize: "0.9rem" }}>
            <strong className="mono">{allStudentReports.length}</strong> submitted report snapshot(s) with trial anomaly flags and safety logs.
          </p>
        </div>
      </div>
    </main>
  );
}
