import { env } from "../config/env";

export type AuditLevel = "INFO" | "WARN" | "ERROR";

/**
 * Šalje audit log audit-service-u.
 * Storage NE SME da padne ako audit ne radi, zato sve hvatamo u try/catch.
 */
export async function auditLog(
  level: AuditLevel,
  action: string,
  details?: Record<string, any>
) {
  try {
    const res = await fetch(`${env.auditUrl}/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service: "storage-service",
        level,
        action,
        details: details ?? {},
        timestamp: new Date().toISOString(),
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.warn(`[audit] failed: ${res.status} ${text}`);
    }
  } catch (err) {
    console.warn("[audit] error sending log:", err);
  }
}
