import { env } from "../config/env";

export type AuditLevel = "INFO" | "WARN" | "ERROR";

/**
 * Sales ne sme da padne ako audit nije završen/up.
 */
export async function auditLog(
  level: AuditLevel,
  action: string,
  details?: Record<string, any>
) {
  try {
    await fetch(`${env.auditUrl}/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service: "sales-service",
        level,
        action,
        details: details ?? {},
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (err) {
    console.warn("[audit] error:", err);
  }
}
