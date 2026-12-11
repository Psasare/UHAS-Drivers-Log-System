"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface DriverItem {
  id: string;
  staff_id: string | null;
  phone_number: string | null;
  email: string | null;
  full_name: string;
  department_id: string | null;
  department_name: string | null;
  account_status: string;
  license_number: string | null;
  license_class: string | null;
  license_expiry_date: string | null;
  assigned_vehicle_reg: string | null;
}

export function DriversManager({
  initialDrivers,
  departments,
  canManage,
}: {
  initialDrivers: DriverItem[];
  departments: { id: string; name: string }[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [drivers, setDrivers] = useState(initialDrivers);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [staffId, setStaffId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseClass, setLicenseClass] = useState("C");
  const [licenseExpiry, setLicenseExpiry] = useState("");

  async function refreshDrivers() {
    const res = await fetch("/api/v1/drivers");
    if (res.ok) {
      const data = await res.json();
      setDrivers(data.drivers);
    }
    router.refresh();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          staff_id: staffId || null,
          phone_number: phoneNumber,
          email: email || null,
          department_id: departmentId || null,
          license_number: licenseNumber,
          license_class: licenseClass,
          license_expiry_date: licenseExpiry,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create driver.");
        return;
      }
      setFullName("");
      setStaffId("");
      setPhoneNumber("");
      setEmail("");
      setLicenseNumber("");
      setLicenseExpiry("");
      await refreshDrivers();
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(id: string, name: string) {
    setError(null);
    const res = await fetch(`/api/v1/drivers/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || `Could not archive ${name}.`);
      return;
    }
    await refreshDrivers();
  }

  return (
    <>
      {canManage && (
        <details className="disclosure">
          <summary>
            <span>Register new driver</span>
            <span className="badge">Add</span>
          </summary>
          <div className="disclosure-body">
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="d-name">Full Name</label>
                <input id="d-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="d-staff">Staff ID</label>
                <input id="d-staff" value={staffId} onChange={(e) => setStaffId(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="d-phone">Phone Number</label>
                <input
                  id="d-phone"
                  required
                  placeholder="0240000000"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="d-email">Email (optional)</label>
                <input id="d-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="d-dept">Department / Unit</label>
                <select id="d-dept" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
                  <option value="">Unassigned</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="d-lic">License Number</label>
                <input id="d-lic" required value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="d-class">License Class</label>
                <input id="d-class" required value={licenseClass} onChange={(e) => setLicenseClass(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="d-exp">License Expiry</label>
                <input
                  id="d-exp"
                  type="date"
                  required
                  value={licenseExpiry}
                  onChange={(e) => setLicenseExpiry(e.target.value)}
                />
              </div>
            </div>
            {error && <p className="error">{error}</p>}
            <button className="btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save driver"}
            </button>
          </form>
          </div>
        </details>
      )}

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Drivers ({drivers.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Driver</th>
                <th>Contact</th>
                <th>Department</th>
                <th>License</th>
                <th>Vehicle</th>
                <th>Status</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {drivers.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 7 : 6} className="muted">
                    No drivers registered yet.
                  </td>
                </tr>
              ) : (
                drivers.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <strong>{d.full_name}</strong>
                      <div className="muted" style={{ fontSize: "0.78rem" }}>
                        {d.staff_id || "No staff ID"}
                      </div>
                    </td>
                    <td>
                      {d.phone_number || <span className="muted">No phone</span>}
                      <div className="muted" style={{ fontSize: "0.78rem" }}>
                        {d.email || "—"}
                      </div>
                    </td>
                    <td>{d.department_name || <span className="muted">—</span>}</td>
                    <td>
                      {d.license_number ? (
                        <>
                          {d.license_number} ({d.license_class})
                          <div className="muted" style={{ fontSize: "0.78rem" }}>
                            Exp: {d.license_expiry_date}
                          </div>
                        </>
                      ) : (
                        <span className="muted">Profile incomplete</span>
                      )}
                    </td>
                    <td>{d.assigned_vehicle_reg || <span className="muted">Unassigned</span>}</td>
                    <td>
                      <span className={d.account_status === "active" ? "badge" : "badge badge-warn"}>
                        {d.account_status}
                      </span>
                    </td>
                    {canManage && (
                      <td>
                        <button
                          className="btn btn-danger"
                          type="button"
                          onClick={() => handleArchive(d.id, d.full_name)}
                        >
                          Archive
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
