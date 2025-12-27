// client/src/services/AnalyticsDataService.ts
import axios from "axios";

const API = import.meta.env.VITE_GATEWAY_URL;

export class AnalyticsDataService {
  async createReport(period: "DAY" | "MONTH" | "YEAR") {
    const res = await axios.post(
      `${API}/analytics-data/analytics/reports`,
      { period }
    );
    return res.data;
  }

  async listReports() {
    const res = await axios.get(
      `${API}/analytics-data/analytics/reports`
    );
    return res.data;
  }

  async downloadPdf(reportId: number) {
    const res = await axios.get(
      `${API}/analytics-data/analytics/reports/${reportId}/pdf`,
      { responseType: "blob" }
    );
    return res.data;
  }
}
