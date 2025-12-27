import { Between } from "typeorm";
import { AppDataSource } from "../config/data-source";
import { SaleRecord } from "../domain/entities/SaleRecord";
import type { ReportPeriod } from "../domain/types";

function toDateOnly(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function buildSalesReport(args: { period: ReportPeriod; from?: string; to?: string }) {
  const repo = AppDataSource.getRepository(SaleRecord);

  const fromDate = args.from ? new Date(args.from + "T00:00:00.000Z") : undefined;
  const toDate = args.to ? new Date(args.to + "T23:59:59.999Z") : undefined;

  const where = fromDate && toDate ? { soldAt: Between(fromDate, toDate) } : {};

  const rows = await repo.find({ where, order: { soldAt: "ASC" } });

  // totals
  let revenue = 0;
  let units = 0;
  for (const r of rows) {
    revenue += Number(r.lineTotal);
    units += r.qty;
  }
  const orders = rows.length; // jednostavno, dovoljno za projekat

  // trend grouping
  const trendMap = new Map<string, { revenue: number; units: number }>();
  for (const r of rows) {
    const d = new Date(r.soldAt);
    let key = toDateOnly(d);

    if (args.period === "YEAR" || args.period === "TOTAL") {
      key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; // YYYY-MM
    }
    // WEEK/MONTH -> day granularity ok

    const cur = trendMap.get(key) ?? { revenue: 0, units: 0 };
    cur.revenue += Number(r.lineTotal);
    cur.units += r.qty;
    trendMap.set(key, cur);
  }
  const trend = Array.from(trendMap.entries()).map(([label, v]) => ({
    label,
    revenue: Number(v.revenue.toFixed(2)),
    units: v.units,
  }));

  // top10
  const topMap = new Map<number, { perfumeId: number; name: string; units: number; revenue: number }>();
  for (const r of rows) {
    const cur = topMap.get(r.perfumeId) ?? { perfumeId: r.perfumeId, name: r.perfumeName, units: 0, revenue: 0 };
    cur.units += r.qty;
    cur.revenue += Number(r.lineTotal);
    topMap.set(r.perfumeId, cur);
  }
  const top10 = Array.from(topMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10)
    .map((x) => ({ ...x, revenue: Number(x.revenue.toFixed(2)) }));

  return {
    totals: { revenue: Number(revenue.toFixed(2)), units, orders },
    trend,
    top10,
    rowCount: rows.length,
  };
}
