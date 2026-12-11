"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { UserRole } from "@/lib/auth/rbac";

export interface AdminUserItem {
  id: string;
  auth_user_id: string | null;
  staff_id: string | null;
  phone_number: string | null;
  email: string | null;
  full_name: string;
  role: UserRole;
  department_id: string | null;
  department_name: string | null;
  account_status: string;
  is_disabled: boolean;
  license_number: string | null;
  created_at: string;
}

export interface DepartmentOption {
  id: string;
  name: string;
  org_type: string;
}

const ROLE_LABELS: Record<UserRole, string> = {
  it_admin: "System Admin",
  fleet_officer: "Fleet Officer",
  department_head: "Department Head",
  management_auditor: "Management / Auditor",
  driver: "Driver",
};

function generateStrongPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function UsersManager({
  initialUsers,
  departments,
  currentUserId,
  currentUserRole,
}: {
  initialUsers: AdminUserItem[];
  departments: DepartmentOption[];
  currentUserId: string;
  currentUserRole: UserRole;
}) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [roleFilter, setRoleFilter] = useState<"all" | "admins" | "drivers" | "oversight">("all");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdBanner, setCreatedBanner] = useState<{
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
  } | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("driver");
  const [departmentId, setDepartmentId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [staffId, setStaffId] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseClass, setLicenseClass] = useState("");
  const [licenseExpiryDate, setLicenseExpiryDate] = useState("");

  const isSystemAdmin = currentUserRole === "it_admin";
  const assignableRoles: UserRole[] = isSystemAdmin
    ? ["driver", "fleet_officer", "department_head", "management_auditor", "it_admin"]
    : ["driver", "department_head", "management_auditor"];

  async function refreshUsers() {
    const res = await fetch("/api/v1/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users);
    }
    router.refresh();
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreatedBanner(null);
    setSaving(true);

    try {
      const res = await fetch("/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          role,
          department_id: departmentId || null,
          phone_number: phoneNumber.trim() || null,
          staff_id: staffId.trim() || null,
          license_number: role === "driver" && licenseNumber.trim() ? licenseNumber.trim() : null,
          license_class: role === "driver" && licenseClass.trim() ? licenseClass.trim() : null,
          license_expiry_date: role === "driver" && licenseExpiryDate ? licenseExpiryDate : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create user account.");
        return;
      }

      setCreatedBanner({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });
      setFullName("");
      setEmail("");
      setPassword("");
      setPhoneNumber("");
      setStaffId("");
      setLicenseNumber("");
      setLicenseClass("");
      setLicenseExpiryDate("");
      await refreshUsers();
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleDisable(user: AdminUserItem) {
    setError(null);
    const res = await fetch(`/api/v1/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_disabled: !user.is_disabled }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Could not update user status.");
      return;
    }
    await refreshUsers();
  }

  async function handleRoleChange(user: AdminUserItem, nextRole: UserRole) {
    setError(null);
    const res = await fetch(`/api/v1/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Could not update user role.");
      return;
    }
    await refreshUsers();
  }

  const filteredUsers = users.filter((u) => {
    if (roleFilter === "admins") return u.role === "it_admin" || u.role === "fleet_officer";
    if (roleFilter === "drivers") return u.role === "driver";
    if (roleFilter === "oversight") return u.role === "department_head" || u.role === "management_auditor";
    return true;
  });

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: "0 0 4px" }}>Assign new user account</h2>
            <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
              Public sign-up is disabled. Create login-ready UHAS accounts here for new drivers, department heads,
              auditors, fleet officers, or system administrators.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setPassword(generateStrongPassword())}
          >
            Generate password
          </button>
        </div>

        <form onSubmit={handleCreateUser}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="u-name">Full Name</label>
              <input
                id="u-name"
                required
                placeholder="e.g. Kwame Mensah"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="u-email">Email Address</label>
              <input
                id="u-email"
                type="email"
                required
                placeholder="name@uhas.edu.gh"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="u-pass">Temporary Password (min 8 chars)</label>
              <input
                id="u-pass"
                type="text"
                required
                minLength={8}
                placeholder="Enter or generate password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="u-role">Assigned Role</label>
              <select id="u-role" value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                {assignableRoles.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="u-dept">Department / Unit (optional)</label>
              <select id="u-dept" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
                <option value="">Unassigned</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.org_type})
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="u-phone">Phone Number (optional)</label>
              <input
                id="u-phone"
                placeholder="0240000000"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="u-staff">Staff ID (optional)</label>
              <input
                id="u-staff"
                placeholder="UHAS-STF-001"
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
              />
            </div>

            {role === "driver" && (
              <>
                <div className="field">
                  <label htmlFor="u-lic">License Number (optional)</label>
                  <input
                    id="u-lic"
                    placeholder="GHA-DL-123456"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="u-lic-class">License Class (optional)</label>
                  <input
                    id="u-lic-class"
                    placeholder="C / D"
                    value={licenseClass}
                    onChange={(e) => setLicenseClass(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="u-lic-exp">License Expiry (optional)</label>
                  <input
                    id="u-lic-exp"
                    type="date"
                    value={licenseExpiryDate}
                    onChange={(e) => setLicenseExpiryDate(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>

          {error && <p className="error">{error}</p>}

          {createdBanner && (
            <div className="card status-banner-ok" style={{ padding: "14px 16px", marginTop: 8 }}>
              <strong style={{ display: "block", marginBottom: 4 }}>
                Account created for {createdBanner.fullName} ({ROLE_LABELS[createdBanner.role]})
              </strong>
              <div className="muted" style={{ fontSize: "0.86rem" }}>
                Email: <code>{createdBanner.email}</code> &middot; Temporary password:{" "}
                <code>{createdBanner.password}</code>
              </div>
              <div className="muted" style={{ fontSize: "0.8rem", marginTop: 4 }}>
                Share these credentials securely with the user. They can sign in immediately at <code>/auth/sign-in</code>.
              </div>
            </div>
          )}

          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Creating account..." : "Assign account"}
          </button>
        </form>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
          <h2 style={{ margin: 0 }}>System User Accounts ({filteredUsers.length})</h2>
          <div className="row" style={{ gap: 6 }}>
            {(
              [
                ["all", "All"],
                ["admins", "Admins & Officers"],
                ["drivers", "Drivers"],
                ["oversight", "Heads & Auditors"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`nav-pill ${roleFilter === key ? "nav-pill-active" : ""}`}
                onClick={() => setRoleFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const isSelf = u.id === currentUserId;
                const canModifyTarget =
                  !isSelf && (isSystemAdmin || (u.role !== "it_admin" && u.role !== "fleet_officer"));
                return (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.full_name}</strong>
                      <div className="muted" style={{ fontSize: "0.82rem" }}>
                        {u.email || "-"}
                        {u.staff_id ? ` · ${u.staff_id}` : ""}
                      </div>
                    </td>
                    <td>
                      {canModifyTarget ? (
                        <select
                          aria-label={`Role for ${u.full_name}`}
                          value={u.role}
                          style={{ padding: "5px 8px", fontSize: "0.82rem", width: "auto" }}
                          onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                        >
                          {assignableRoles.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABELS[r]}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="badge">{ROLE_LABELS[u.role]}</span>
                      )}
                    </td>
                    <td>{u.department_name || <span className="muted">-</span>}</td>
                    <td>
                      <span className={u.is_disabled ? "badge badge-warn" : "badge"}>
                        {u.is_disabled ? "disabled" : u.account_status}
                      </span>
                    </td>
                    <td>
                      {canModifyTarget ? (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: "5px 10px", fontSize: "0.8rem" }}
                          onClick={() => handleToggleDisable(u)}
                        >
                          {u.is_disabled ? "Enable" : "Disable"}
                        </button>
                      ) : (
                        <span className="muted" style={{ fontSize: "0.8rem" }}>
                          {isSelf ? "Current session" : "Admin only"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
