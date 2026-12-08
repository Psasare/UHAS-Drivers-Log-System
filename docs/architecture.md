# UHAS Fleet, Fuel and Driver Activity Tracking System — Technical Architecture

**Status:** Approved Technical Baseline (V1)  
**Scope:** Core V1 Fleet, Fuel, Maintenance, Daily Activity & Reporting PWA  

---

## 1. Core Architectural Principles

1. **Hosting-Agnostic by Design:** Zero lock-in to a specific cloud vendor or on-premise OS. All persistence, object storage, mail, and cron execution sit behind standard interfaces configured via environment variables so the system can run equally well on a **UHAS Linux VM (Docker Compose)** or **managed cloud hosting**.
2. **Offline-First for Drivers, Live-Connected for Admins:** Drivers operate in weak/no-signal areas; admin/management views operate online.
3. **Checkpoint + Odometer First GPS:** A pure browser PWA cannot guarantee continuous background GPS when a phone screen locks. Official mileage comes from **odometer readings**, anchored by **Start/End GPS checkpoints** and best-effort foreground breadcrumbs.
4. **Immutable Auditability & Privacy (Ghana Data Protection Act, 2012 - Act 843):** Soft deletes only, append-only audit logs, department snapshots on historical records, and authenticated/RBAC-gated media endpoints.

---

## 2. System Components

```text
+-------------------------------------------------------------------+
|                        Client Layer (Browser / PWA)               |
|  - Driver App Shell (/driver/*): Service Worker + IndexedDB Queue |
|  - Admin & Reports (/admin/*): Dashboard, Approvals, Exports      |
+---------------------------------+---------------------------------+
                                  | HTTPS (JSON + Multipart Media)
                                  v
+-------------------------------------------------------------------+
|                     Backend API & Worker (Node.js)                |
|  - Auth & RBAC Middleware (Argon2id + JWT + Revocable Sessions)   |
|  - Sync Engine (Idempotent batch ingest + Odometer/Fuel math)     |
|  - StorageService (S3-compatible SDK -> MinIO or Cloud R2/S3)     |
|  - NotificationService (In-app + Web Push + Email; SMS hook V2)   |
|  - Export Service (Excel/PDF reports with row-level scoping)      |
|  - Daily Job Runner (Service/License alerts + Retention cleanup)  |
+----------------+---------------------------------+----------------+
                 |                                 |
                 v                                 v
+---------------------------------+ +-------------------------------+
|        PostgreSQL 15+           | |   Private S3 Object Storage   |
|  - Relational data + JSONB      | |  - Driver passport photos     |
|  - Append-only audit_logs       | |  - Fuel receipt photos        |
|  - No PostGIS dependency        | |  - Served via RBAC proxy/URLs |
+---------------------------------+ +-------------------------------+
```

---

## 3. Key Technical Decisions

### 3.1 Frontend & Offline Strategy
* **Framework:** Next.js (React + TypeScript).
* **Driver App Shell (`/driver/*`):**
  * Precached via Service Worker (Serwist / Workbox) so check-in, trips, and fuel logging open with zero network.
  * Reference data (`assigned_vehicle`, `uhas_locations`, trip purposes, active shift) cached in **IndexedDB** (`Dexie.js`).
  * Outbox queue stores pending mutations with:
    * `idempotency_key` (client-generated UUID v4)
    * `client_occurred_at` (ISO timestamp from device)
  * **Photo Handling:** Passport and receipt photos are resized/compressed on-device (`<= 1200px`, JPEG/WebP ~150 KB, EXIF stripped) before queuing in IndexedDB. JSON metadata syncs first; media uploads retry independently with exponential backoff.
  * **No Live Map Tiles Required for Drivers:** Driver screens show resolved location cards (`Phase 2 — Sonam Block`, `GPS Locked ±12m`) rather than downloading map tiles on mobile data.

### 3.2 GPS, Location Resolution & Distance Rules
* **Trip Start & End:** Acquire high-accuracy GPS fix (`enableHighAccuracy: true`) when the driver taps **Start Trip** and **End Trip**.
* **Foreground Breadcrumbs (Best-Effort):** While the app remains open in foreground during a trip, capture filtered points (reject `accuracy > 50m` and impossible speed jumps > `160 km/h`).
* **3-Tier Location Naming:**
  1. **Offline Campus Geofence:** Match `(lat, lng)` via Haversine distance against cached `uhas_locations` (`radius_meters`).
  2. **Online Server Reverse-Geocode:** On sync, if outside UHAS campus geofences, optionally resolve a readable place name via cached Nominatim/geocoder lookup.
  3. **Manual Place Name:** Driver can enter or pick a destination when offline outside campus.
* **Official Distance:** `end_odometer_km - start_odometer_km` when vehicle `odometer_status = 'working'`. GPS checkpoint Haversine distance serves as a sanity lower bound to detect anomalies (e.g., large odometer jump with start/end GPS 200m apart). If `odometer_status = 'faulty'`, fall back to GPS distance with a required driver note.

### 3.3 Fuel Efficiency & Anomaly Engine
* **Unit Normalization:** Accept `litres`, `imperial_gallons` (`× 4.54609`), or `us_gallons` (`× 3.78541`), storing both original input and `litres_normalized`.
* **Accurate `km/L` Span Calculation:** Calculated **only between consecutive full-tank fills** (`is_full_tank = true`) that are `submitted` or `approved`:
  $$\text{km/L} = \frac{\text{odometer}_{\text{end\_full}} - \text{odometer}_{\text{start\_full}}}{\sum \text{litres}_{\text{partial\_between}} + \text{litres}_{\text{end\_full}}}$$
* **Event-Time Ordering:** Anomaly checks (backward odometer, rapid double fill-up, tank capacity overflow, low `km/L`, fuel with zero trips) evaluate records ordered by `client_occurred_at`, never `server_received_at`, preventing false positives from delayed offline syncs.

### 3.4 Alerts & Background Jobs (V1)
* **Daily Job Runner (`run-daily-alerts`):** Executes once daily (e.g., 07:00 GMT) via `node-cron` (VM) or HTTP cron trigger (cloud):
  * Flags vehicles within **14 days** (or configured km threshold) of `next_service_due`.
  * Flags driver licenses (and optional insurance/roadworthiness) expiring within **30 days**.
  * Flags `daily_shifts` left `open` from prior calendar days.
* **V1 Delivery Channels:** Persistent In-App Alert Center + PWA Web Push (VAPID) + Institutional Email Digest (`SMTP`).
* **V2 Extension Point:** `NotificationService` provider interface accepts an SMS/WhatsApp adapter later without modifying alert rules.

### 3.5 Security, RBAC & Data Retention
* **Authentication:** Staff ID or Phone Number + Password (`Argon2id`).
  * 5 consecutive failed logins trigger a **15-minute cooldown** (avoiding permanent road lockouts).
  * Fleet Officer / IT Admin can issue a **one-time reset password** (`must_change_password = true`) or immediately disable/revoke sessions for a lost phone.
* **Row-Level Scoping:** All API queries and Excel/PDF exports enforce role scoping in the backend (`driver` = self only; `department_head` = own department snapshot only; `management_auditor` = read-only university-wide; `fleet_officer` / `it_admin` = full operational access).
* **Department Snapshots:** Every shift, trip, fuel, and maintenance record stores `department_id_snapshot` at creation time so driver transfers do not alter historical department cost reports.
* **Audit & Retention:** Core tables use soft deletes (`archived_at`). Every mutation writes to append-only `audit_logs`. A scheduled `retention-cleanup` job purges raw `trip_breadcrumbs` older than the configured retention period (default: 12 months) while preserving summarized `trips` rows.
