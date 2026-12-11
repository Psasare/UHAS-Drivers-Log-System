"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface AdminAnomalyItem {
  id: string;
  vehicle_registration: string;
  driver_name: string | null;
  flag_type: string;
  severity: string;
  details_json: Record<string, unknown>;
  driver_explanation: string | null;
  status: string;
  created_at: string;
}

export function AnomaliesManager({
  initialAnomalies,
  canManage,
}: {
  initialAnomalies: AdminAnomalyItem[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [anomalies, setAnomalies] = useState(initialAnomalies);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleStatus(id: string, status: "acknowledged" | "resolved" | "dismissed") {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/v1/anomalies/${id}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not update anomaly flag.");
        return;
      }
      const listRes = await fetch("/api/v1/anomalies");
      if (listRes.ok) {
        const listJson = await listRes.json();
        setAnomalies(listJson.anomalies);
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Fuel &amp; Distance Anomaly Flags ({anomalies.length})</h2>
      {error && <p className="error">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Flag</th>
              <th>Vehicle / Driver</th>
              <th>Details &amp; Driver Note</th>
              <th>Status</th>
              {canManage && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {anomalies.length === 0 ? (
              <tr>
                <td colSpan={canManage ? 5 : 4} className="muted">
                  No anomaly flags recorded.
                </td>
              </tr>
            ) : (
              anomalies.map((a) => (
                <tr key={a.id}>
                  <td>
                    <span className={a.severity === "high" ? "badge badge-warn" : "badge badge-muted"}>
                      {a.flag_type.replaceAll("_", " ")}
                    </span>
                    <div className="muted" style={{ fontSize: "0.78rem" }}>
                      severity: {a.severity}
                    </div>
                  </td>
                  <td>
                    <strong>{a.vehicle_registration}</strong>
                    <div className="muted" style={{ fontSize: "0.78rem" }}>
                      {a.driver_name || "-"}
                    </div>
                  </td>
                  <td>
                    <code style={{ fontSize: "0.78rem" }}>{JSON.stringify(a.details_json)}</code>
                    {a.driver_explanation && (
                      <div style={{ marginTop: 4, fontSize: "0.85rem" }}>
                        <strong>Driver note:</strong> {a.driver_explanation}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={a.status === "open" ? "badge badge-warn" : "badge"}>{a.status}</span>
                  </td>
                  {canManage && (
                    <td>
                      <div className="row" style={{ gap: 6 }}>
                        <button
                          className="btn"
                          style={{ padding: "5px 9px", fontSize: "0.8rem" }}
                          type="button"
                          disabled={busyId === a.id}
                          onClick={() => handleStatus(a.id, "resolved")}
                        >
                          Resolve
                        </button>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: "5px 9px", fontSize: "0.8rem" }}
                          type="button"
                          disabled={busyId === a.id}
                          onClick={() => handleStatus(a.id, "dismissed")}
                        >
                          Dismiss
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
