import { auth } from "@/lib/auth/server";
import { query, syncFleetUser } from "@/lib/db";
import { formatRoleLabel } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

interface AuditRow {
  id: string;
  actor_name: string | null;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  occurred_at: string;
}

export default async function AdminAuditLogsPage() {
  const { data: session } = await auth.getSession();
  const user = await syncFleetUser(session!.user);

  if (!["fleet_officer", "it_admin", "management_auditor"].includes(user.role)) {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Audit Logs Restricted</h2>
        <p className="muted">Only Fleet Officers, IT Admins, and Management Auditors can view the audit trail.</p>
      </div>
    );
  }

  const { rows } = await query<AuditRow>(
    `SELECT
       a.id::text,
       u.full_name AS actor_name,
       u.email AS actor_email,
       a.actor_role,
       a.action,
       a.entity_type,
       a.entity_id::text,
       a.occurred_at::text
     FROM public.audit_logs a
     LEFT JOIN public.users u ON u.id = a.actor_id
     ORDER BY a.occurred_at DESC, a.id DESC
     LIMIT 50`
  );

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Immutable Audit Trail (Latest 50)</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Entity</th>
              <th>Record ID</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="muted">
                  No audit events recorded yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{row.occurred_at}</td>
                  <td>
                    {row.actor_name || "System"}{" "}
                    <span className="muted">({formatRoleLabel(row.actor_role)})</span>
                  </td>
                  <td>
                    <span className="badge">{row.action}</span>
                  </td>
                  <td>{row.entity_type}</td>
                  <td>
                    <code>{row.entity_id || "-"}</code>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
