// client/src/services/AnalyticsPerformanceService.ts
import axios from "axios";

const API = import.meta.env.VITE_GATEWAY_URL;

export class AnalyticsPerformanceService {
  async simulate(algorithm: string, deliveries: number) {
    const res = await axios.post(
      `${API}/analytics-performance/performance/simulate`,
      { algorithm, deliveries }
    );
    return res.data;
  }

  async listRuns() {
    const res = await axios.get(
      `${API}/analytics-performance/performance/runs`
    );
    return res.data;
  }

  async downloadPdf(runId: number) {
    const res = await axios.get(
      `${API}/analytics-performance/performance/runs/${runId}/pdf`,
      { responseType: "blob" }
    );
    return res.data;
  }
}
