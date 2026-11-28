"use client";

import React from "react";
import { KCSE_PAST_PAPER_RESOURCES } from "@shule/shared";
import { ExternalLink } from "lucide-react";

export default function KcsePastPapersSection() {
  return (
    <section className="surface" style={{ marginTop: 22 }}>
      <div style={{ marginBottom: 14 }}>
        <div className="meta-line" style={{ marginBottom: 4 }}>
          <span>External Examination &amp; Curriculum Portals</span>
          <span>·</span>
          <span>KNEC &amp; KICD</span>
        </div>
        <h2>Past Papers &amp; Marking Resources</h2>
        <p className="muted" style={{ margin: "4px 0 0", fontSize: "0.88rem" }}>
          Verify official KNEC Paper 3 practical formats, apparatus lists, and archived marking schemes through trusted Kenyan examination and curriculum portals.
        </p>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {KCSE_PAST_PAPER_RESOURCES.map((res) => (
          <a
            key={res.id}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            className="surface-subtle"
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 10,
              textDecoration: "none",
            }}
          >
            <div>
              <div className="meta-line" style={{ marginBottom: 4 }}>
                <span style={{ fontWeight: 700, color: "var(--emerald)" }}>{res.publisher}</span>
              </div>
              <h3 style={{ fontSize: "0.96rem", marginBottom: 4 }}>{res.title}</h3>
              <p className="muted" style={{ margin: 0, fontSize: "0.84rem", lineHeight: 1.45 }}>
                {res.description}
              </p>
            </div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.82rem",
                fontWeight: 700,
                color: "var(--emerald)",
              }}
            >
              <span>Open resource</span>
              <ExternalLink size={14} />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
