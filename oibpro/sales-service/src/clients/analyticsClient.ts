import { env } from "../config/env";

/**
 * Analitika možda još nije implementirana -> ne rušimo purchase.
 */
export async function notifyAnalytics(payload: any) {
  try {
    const res = await fetch(`${env.analyticsUrl}/analytics/sales`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.warn(`[analytics] failed: ${res.status} ${text}`);
    }
  } catch (err) {
    console.warn("[analytics] error:", err);
  }
}
