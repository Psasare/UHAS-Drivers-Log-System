"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface DepartmentItem {
  id: string;
  name: string;
  org_type: string;
  code: string | null;
}

export function DepartmentsManager({
  initialDepartments,
  canManage,
}: {
  initialDepartments: DepartmentItem[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [departments, setDepartments] = useState(initialDepartments);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [orgType, setOrgType] = useState("department");
  const [code, setCode] = useState("");

  async function refreshDepartments() {
    const res = await fetch("/api/v1/departments");
    if (res.ok) {
      const data = await res.json();
      setDepartments(data.departments);
    }
    router.refresh();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          org_type: orgType,
          code: code || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create department.");
        return;
      }
      setName("");
      setCode("");
      await refreshDepartments();
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(id: string) {
    setError(null);
    const res = await fetch(`/api/v1/departments/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Could not archive department.");
      return;
    }
    await refreshDepartments();
  }

  return (
    <>
      {canManage && (
        <details className="disclosure">
          <summary>
            <span>Add department or unit</span>
            <span className="badge">Add</span>
          </summary>
          <div className="disclosure-body">
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="dept-name">Name</label>
                <input id="dept-name" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="dept-type">Type</label>
                <select id="dept-type" value={orgType} onChange={(e) => setOrgType(e.target.value)}>
                  <option value="department">Department</option>
                  <option value="unit">Unit</option>
                  <option value="directorate">Directorate</option>
                  <option value="institute">Institute</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="dept-code">Code (optional)</label>
                <input id="dept-code" placeholder="UHAS-FIN" value={code} onChange={(e) => setCode(e.target.value)} />
              </div>
            </div>
            {error && <p className="error">{error}</p>}
            <button className="btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save department"}
            </button>
          </form>
          </div>
        </details>
      )}

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Departments &amp; Units ({departments.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Code</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {departments.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.name}</strong>
                  </td>
                  <td>{d.org_type}</td>
                  <td>{d.code || <span className="muted">-</span>}</td>
                  {canManage && (
                    <td>
                      <button className="btn btn-danger" type="button" onClick={() => handleArchive(d.id)}>
                        Archive
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
