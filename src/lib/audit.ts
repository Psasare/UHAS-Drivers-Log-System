import type { PoolClient } from "pg";
import { query } from "@/lib/db";

export interface AuditLogInput {
  actorId: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  beforeData?: unknown;
  afterData?: unknown;
  request?: Request;
}

function extractClientIp(request?: Request): string | null {
  if (!request) return null;
  const forwarded = request.headers.get("x-forwarded-for");
  const candidate = forwarded ? forwarded.split(",")[0]?.trim() : request.headers.get("x-real-ip")?.trim();
  if (!candidate) return null;
  // Basic IPv4/IPv6 sanity check so Postgres INET cast never rejects malformed headers
  return /^[0-9a-fA-F:.]{3,45}$/.test(candidate) ? candidate : null;
}

/**
 * Appends an immutable event to public.audit_logs.
 * Pass `client` when recording inside an active database transaction.
 */
export async function recordAuditLog(input: AuditLogInput, client?: PoolClient): Promise<void> {
  const sql = `
    INSERT INTO public.audit_logs (
      actor_id, actor_role, action, entity_type, entity_id,
      before_data, after_data, ip_address, user_agent
    )
    VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::inet, $9)
  `;

  const params = [
    input.actorId,
    input.actorRole,
    input.action,
    input.entityType,
    input.entityId ?? null,
    input.beforeData !== undefined ? JSON.stringify(input.beforeData) : null,
    input.afterData !== undefined ? JSON.stringify(input.afterData) : null,
    extractClientIp(input.request),
    input.request?.headers.get("user-agent") ?? null,
  ];

  if (client) {
    await client.query(sql, params);
  } else {
    await query(sql, params);
  }
}
