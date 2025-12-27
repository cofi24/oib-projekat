const GW = import.meta.env.VITE_GATEWAY_URL as string;

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} ${res.statusText}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  data: {
    listReports: () => jsonFetch<any[]>(`${GW}/analytics-data/analytics/reports`),
    createReport: (period: "WEEK" | "MONTH" | "YEAR" | "TOTAL") =>
      jsonFetch(`${GW}/analytics-data/analytics/reports`, {
        method: "POST",
        body: JSON.stringify({ period }),
      }),
    reportPdfUrl: (id: number) => `${GW}/analytics-data/analytics/reports/${id}/pdf`,
  },
  perf: {
    listRuns: () => jsonFetch<any[]>(`${GW}/analytics-performance/performance/runs`),
    simulate: (algorithm: "BATCH_3_FAST" | "SINGLE_SLOW" | "MIXED", deliveries: number) =>
      jsonFetch(`${GW}/analytics-performance/performance/simulate`, {
        method: "POST",
        body: JSON.stringify({ algorithm, deliveries }),
      }),
    runPdfUrl: (id: number) => `${GW}/analytics-performance/performance/runs/${id}/pdf`,
  },
};
