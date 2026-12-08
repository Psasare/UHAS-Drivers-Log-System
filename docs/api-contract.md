# UHAS Fleet & Driver Activity System — REST API & Sync Contract (V1)

All endpoints live under `/api/v1` over HTTPS and return JSON (`application/json`), except file uploads (`multipart/form-data`) and report exports (`.xlsx`, `.pdf`).

---

## 1. Role-Based Access Matrix

| Role | Scope | Capabilities |
| :--- | :--- | :--- |
| `driver` | Own records only | Bootstrap, shift check-in/out, start/end trips, fuel logs, issue reports, edit `needs_correction` entries |
| `department_head` | Own `department_id` only | Read-only dashboard, trips, fuel, maintenance, and Excel/PDF exports for their department |
| `management_auditor` | University-wide (read-only) | Read-only dashboards, reports, exports, anomaly logs, and audit logs |
| `fleet_officer` | University-wide (operational) | Manage drivers/vehicles/locations, approve/reject/request correction on fuel & maintenance, resolve anomalies, reset driver passwords, lock accounts |
| `it_admin` | University-wide (system) | All `fleet_officer` capabilities + manage `department_head`/`management_auditor`/`fleet_officer` accounts & system config |

---

## 2. Authentication & Account Control

| Method | Endpoint | Access | Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | `{ identifier (staff_id or phone_number), password, device_label }`. Sets/returns short-lived JWT + refresh token. Enforces 15-min cooldown after 5 failures. |
| `POST` | `/auth/refresh` | Authenticated | Rotates refresh token; rejects immediately if `sessions.revoked_at` is set or `users.is_disabled = true`. |
| `POST` | `/auth/logout` | Authenticated | Revokes current session; client clears IndexedDB outbox/cache if shared device. |
| `POST` | `/auth/change-password` | Authenticated | Required on first login when `must_change_password = true`. |
| `POST` | `/admin/users/:id/reset-password` | `fleet_officer`, `it_admin` | Generates one-time temporary password, sets `must_change_password = true`, revokes active sessions, writes `audit_logs`. |
| `POST` | `/admin/users/:id/lock` | `fleet_officer`, `it_admin` | Sets `is_disabled = true`, revokes all active `sessions`, writes `audit_logs`. |
| `POST` | `/auth/push-subscribe` | Authenticated | Registers Web Push VAPID subscription (`endpoint`, `p256dh`, `auth`). |

---

## 3. Driver Offline Bootstrap & Batch Sync

### `GET /driver/bootstrap`
Called on login and whenever connectivity returns to refresh IndexedDB cache:
* Returns `driver_profile`, `assigned_vehicle` (including `odometer_status`, `current_odometer_km`), `active_shift` (or `unclosed_prior_shift` if yesterday wasn't closed), `uhas_locations`, and `trip_purposes`.

### `POST /sync/batch`
Accepts an ordered array of offline mutations queued in IndexedDB while the driver had weak/no signal.
* **Request payload:**
```json
{
  "mutations": [
    {
      "idempotency_key": "uuid-v4",
      "type": "SHIFT_CHECK_IN | SHIFT_CHECK_OUT | TRIP_START | TRIP_END | TRIP_BREADCRUMBS | FUEL_CREATE | ISSUE_CREATE",
      "client_occurred_at": "2026-12-08T08:15:00Z",
      "payload": {}
    }
  ]
}
```
* **Processing rules:**
  1. Sort/process mutations in chronological order by `client_occurred_at`.
  2. If `idempotency_key` already exists in the target table, return `{ status: "duplicate_ignored", server_id }` with HTTP `200` (safe retry).
  3. Snapshot `department_id` on insert.
  4. Run server-side odometer, `km/L`, and anomaly checks (`anomaly_flags`).
  5. Return per-item results (`applied`, `duplicate_ignored`, or `validation_error`) so the client only removes confirmed items from IndexedDB.

---

## 4. Protected Media Endpoints

| Method | Endpoint | Access | Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/media/upload` | Authenticated | Accepts compressed image (`<= 2 MB`, `image/jpeg` or `image/webp`) + `purpose` (`driver_passport | fuel_receipt`), returns private `object_key`. |
| `GET` | `/media/:objectKey` | RBAC-checked | Verifies caller is `fleet_officer`, `it_admin`, or the owning `driver` before streaming or returning a short-lived (60s) signed S3/MinIO URL. |

---

## 5. Daily Shifts, Trips, Fuel & Maintenance

### Shifts & Trips
* `GET /shifts/open` — Returns current open shift or unclosed shift from a prior date.
* `POST /shifts/check-in` — Creates `daily_shifts` row (`opening_odometer_km`, `checklist_json`). If any checklist item is `"problem"`, automatically creates a `maintenance_entries` row (`work_type = 'driver_issue_report'`) and an alert for `fleet_officer`.
* `POST /shifts/:id/check-out` — Sets `closing_odometer_km`, `status = 'closed'`, updates `vehicles.current_odometer_km`.
* `POST /trips/start` — Captures start GPS checkpoint + `start_odometer_km` + resolved `start_place_name`.
* `POST /trips/:id/breadcrumbs` — Appends filtered foreground GPS points (`accuracy <= 50m`).
* `POST /trips/:id/end` — Captures end GPS checkpoint + `end_odometer_km`, computes `gps_checkpoint_distance_km` and `official_distance_km`, checks for `gps_odometer_mismatch`.

### Fuel & Maintenance
* `POST /fuel` — Records fuel purchase (`original_quantity`, `original_unit`, `is_full_tank`, `odometer_km`, `receipt_photo_key`). Normalizes to litres, evaluates tank capacity / rapid repeat / rollback / `km/L` span rules.
* `PATCH /fuel/:id` — Driver may edit **only** when `approval_status = 'needs_correction'`; resets status to `'submitted'` and logs `before_data`/`after_data` in `audit_logs`.
* `POST /fuel/:id/review` — (`fleet_officer`, `it_admin`) Transitions to `approved`, `needs_correction`, or `rejected` with `review_note`.
* `POST /maintenance` & `POST /maintenance/:id/review` — Same state machine; approving a `routine_service` entry updates `vehicles.next_service_due_date` / `next_service_due_km`.

---

## 6. Fleet Admin, Anomalies, Alerts & Reports

* `GET/POST/PATCH/DELETE(archive) /vehicles` — (`fleet_officer`, `it_admin`; read-only for scoped roles).
* `GET/POST/PATCH/DELETE(archive) /drivers` — (`fleet_officer`, `it_admin`).
* `GET/POST/PATCH /locations` — Manage named `uhas_locations` (Phase 1, Phase 2, Sonam Block, etc.).
* `GET /anomalies` & `POST /anomalies/:id/resolve` — Drivers can attach `driver_explanation`; `fleet_officer` marks `acknowledged | resolved | dismissed`.
* `GET /alerts` & `POST /alerts/:id/read` — Scoped alerts for the logged-in user/role.
* `GET /reports/summary?from=&to=&department_id=&vehicle_id=&driver_id=` — Enforces role scoping before aggregating fuel cost, `km/L`, official distance, trip counts, and maintenance spend.
* `GET /reports/export?format=xlsx|pdf&...` — Streams scoped Excel or PDF management report.

---

## 7. Scheduled Worker Endpoints / CLI Jobs

These functions run daily via `node-cron` (VM) or authenticated internal cron trigger (`X-Cron-Secret`, cloud):

1. **`run-daily-alerts` (07:00 GMT daily):**
   * Vehicles with `next_service_due_date <= CURRENT_DATE + 14 days` or `next_service_due_km - current_odometer_km <= 500`.
   * Drivers with `license_expiry_date <= CURRENT_DATE + 30 days` (plus insurance/roadworthiness within 30 days).
   * `daily_shifts` still `open` from before `CURRENT_DATE` → marks `flagged_unclosed` and raises alert.
   * Deduplicates via `alerts.dedupe_key` and dispatches via `NotificationService` (`in_app`, `web_push`, `email`).
2. **`retention-cleanup` (weekly):**
   * Deletes `trip_breadcrumbs` where `recorded_at < NOW() - INTERVAL '12 months'` while keeping summarized `trips` records intact.
