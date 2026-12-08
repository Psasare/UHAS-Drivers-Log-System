import type { PoolClient } from "pg";
import { query } from "@/lib/db";

export type NotificationChannel = "in_app" | "web_push" | "email" | "sms" | "whatsapp";

export interface DispatchAlertInput {
  targetRole?: string | null;
  targetUserId?: string | null;
  departmentId?: string | null;
  alertType:
    | "service_due"
    | "license_expiry"
    | "insurance_expiry"
    | "roadworthiness_expiry"
    | "unclosed_shift"
    | "checklist_problem"
    | "anomaly_raised";
  title: string;
  message: string;
  entityType: string;
  entityId: string;
  dueDate?: string | null;
  dedupeKey: string;
}

/**
 * Unified V1 notification service.
 * Persists deduplicated in-app alerts in PostgreSQL and records dispatched channels.
 * V2 SMS/WhatsApp providers plug in here without changing alert detection rules.
 */
export async function dispatchAlert(
  input: DispatchAlertInput,
  client?: PoolClient
): Promise<{ created: boolean; id: string | null; channels: NotificationChannel[] }> {
  const channels: NotificationChannel[] = ["in_app"];
  const sql = `
    INSERT INTO public.alerts (
      target_role, target_user_id, department_id, alert_type,
      title, message, entity_type, entity_id, due_date, dedupe_key, sent_channels_json
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::date,$10,$11::jsonb)
    ON CONFLICT (dedupe_key) DO NOTHING
    RETURNING id
  `;
  const params = [
    input.targetRole ?? null,
    input.targetUserId ?? null,
    input.departmentId ?? null,
    input.alertType,
    input.title,
    input.message,
    input.entityType,
    input.entityId,
    input.dueDate ?? null,
    input.dedupeKey,
    JSON.stringify(channels),
  ];

  const res = client ? await client.query<{ id: string }>(sql, params) : await query<{ id: string }>(sql, params);
  return {
    created: Boolean(res.rows[0]),
    id: res.rows[0]?.id ?? null,
    channels,
  };
}
