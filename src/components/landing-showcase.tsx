"use client";

import { useState } from "react";

type TabId = "shift" | "expenses" | "tracking";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "shift", label: "Daily Shift" },
  { id: "expenses", label: "Car Expenses" },
  { id: "tracking", label: "Maps & Reports" },
];

export function LandingShowcase() {
  const [activeTab, setActiveTab] = useState<TabId>("shift");

  return (
    <div className="hero-preview" aria-label="Interactive UHAS driver logbook preview">
      <div className="preview-header">
        <div className="preview-title-group">
          <span className="preview-eyebrow">Live workspace preview</span>
          <span className="preview-vehicle num">Assigned vehicle logbook</span>
        </div>
        <span className="preview-offline-pill">Offline-ready</span>
      </div>

      <div className="preview-tabs" role="tablist" aria-label="Workflow preview sections">
        {TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`preview-tab ${isSelected ? "preview-tab-active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div key={activeTab} className="preview-body" role="tabpanel">
        {activeTab === "shift" && (
          <>
            <div className="preview-row-top">
              <div>
                <div className="preview-label">Opening vehicle check</div>
                <div className="preview-strong">Pre-trip inspection &amp; odometer</div>
              </div>
              <div className="preview-odo num">
                48,210 <span>km</span>
              </div>
            </div>

            <div className="preview-check-grid">
              {["Tyres", "Brakes", "Lights", "Fluids"].map((item) => (
                <div key={item} className="preview-check-chip">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{item} OK</span>
                </div>
              ))}
            </div>

            <div className="preview-activity-card">
              <div className="preview-activity-meta">
                <span className="preview-pill-gold">Official duty</span>
                <span className="preview-time num">08:15 AM</span>
              </div>
              <div className="preview-activity-title">Clinical outreach &amp; staff dispatch</div>
              <div className="preview-activity-sub">
                Odometer, passengers, start/end checkpoints, and activity notes saved even without signal.
              </div>
            </div>
          </>
        )}

        {activeTab === "expenses" && (
          <>
            <div className="preview-row-top">
              <div>
                <div className="preview-label">Assigned car expenses</div>
                <div className="preview-strong">Receipts submitted to Fleet Officer</div>
              </div>
              <span className="preview-pill-gold">Receipt attached</span>
            </div>

            <div className="preview-expense-list">
              <div className="preview-expense-item">
                <div>
                  <div className="preview-expense-name">Vehicle wash &amp; interior clean</div>
                  <div className="preview-expense-meta">Daily car expense · Photo receipt</div>
                </div>
                <div className="preview-expense-cost num">GHS 45.00</div>
              </div>
              <div className="preview-expense-item">
                <div>
                  <div className="preview-expense-name">Parking &amp; gate toll</div>
                  <div className="preview-expense-meta">Hospital duty run · Approved</div>
                </div>
                <div className="preview-expense-cost num">GHS 15.00</div>
              </div>
              <div className="preview-expense-item">
                <div>
                  <div className="preview-expense-name">Tyre puncture repair</div>
                  <div className="preview-expense-meta">Roadside workshop · Pending review</div>
                </div>
                <div className="preview-expense-cost num">GHS 35.00</div>
              </div>
            </div>
          </>
        )}

        {activeTab === "tracking" && (
          <>
            <div className="preview-row-top">
              <div>
                <div className="preview-label">Google Maps &amp; oversight</div>
                <div className="preview-strong">Admin campus points &amp; trip routes</div>
              </div>
              <span className="preview-pill-leaf">Google Maps</span>
            </div>

            <div className="preview-route-box">
              <div className="preview-route-node">
                <span className="preview-node-dot preview-node-start" aria-hidden="true" />
                <div>
                  <div className="preview-expense-name">Campus departure checkpoint</div>
                  <div className="preview-expense-meta">Matched to admin-defined UHAS campus point</div>
                </div>
              </div>
              <div className="preview-route-line" aria-hidden="true" />
              <div className="preview-route-node">
                <span className="preview-node-dot preview-node-end" aria-hidden="true" />
                <div>
                  <div className="preview-expense-name">Destination &amp; route replay</div>
                  <div className="preview-expense-meta">Viewed on Google Maps with GPS breadcrumbs</div>
                </div>
              </div>
            </div>

            <div className="preview-export-bar">
              <span>Department Excel &amp; PDF reports</span>
              <span className="preview-export-tag">Audit trail locked</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
