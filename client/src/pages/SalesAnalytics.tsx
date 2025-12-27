// src/pages/SalesAnalytics.tsx
import { useEffect, useMemo, useState } from "react";
import "../styles/app.css";
import { api } from "../api/api";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

type Period = "WEEK" | "MONTH" | "YEAR" | "TOTAL";

type TrendPoint = {
  label: string; // "YYYY-MM-DD"
  revenue: number;
  units: number;
};

type TopItem = {
  perfumeId: number;
  name: string;
  units: number;
  revenue: number;
};

type ReportCreateResponse = {
  reportId: number;
  totals: { revenue: number; units: number; orders: number };
  trend: TrendPoint[];
  top10: TopItem[];
};

export default function SalesAnalytics() {
  const [period, setPeriod] = useState<Period>("MONTH");
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState<any[]>([]);
  const [error, setError] = useState("");

  // držimo “poslednje generisan” report jer listReports ti vraća samo totals bez trend/top
  const [lastReport, setLastReport] = useState<ReportCreateResponse | null>(null);

  const fmtInt = useMemo(() => new Intl.NumberFormat("sr-RS"), []);
  const fmtMoney = useMemo(
    () =>
      new Intl.NumberFormat("sr-RS", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
      }),
    []
  );

  async function refresh() {
    setError("");
    const data = await api.data.listReports();
    setReports(data);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generate() {
    setLoading(true);
    setError("");
    try {
      const created = (await api.data.createReport(period)) as ReportCreateResponse;
      setLastReport(created);
      await refresh();
    } catch (e: any) {
      setError(e?.message || "Greška pri kreiranju izveštaja");
    } finally {
      setLoading(false);
    }
  }

  function exportPdf(reportId: number) {
    window.open(api.data.reportPdfUrl(reportId), "_blank");
  }

  // ---------- DATA for charts ----------
  const trend: TrendPoint[] = lastReport?.trend ?? [];

  // X axis prettier label (MM-DD)
  const trendForCharts = useMemo(() => {
    return trend.map((p) => ({
      ...p,
      day: p.label?.slice(5), // "12-09"
    }));
  }, [trend]);

  const top10: TopItem[] = lastReport?.top10 ?? [];

  // ---------- KPI cards (from lastReport, fallback to latest list item) ----------
  const latestFromList = reports?.[0] ?? null;

  const totals = useMemo(() => {
    if (lastReport?.totals) return lastReport.totals;

    // fallback: listReports nema “revenue number” nego string totalsRevenue
    const revenue =
      latestFromList?.totalsRevenue != null
        ? Number(latestFromList.totalsRevenue)
        : 0;

    return {
      revenue,
      units: Number(latestFromList?.totalsUnits ?? 0),
      orders: Number(latestFromList?.totalsOrders ?? 0),
    };
  }, [lastReport, latestFromList]);

  const avgUnitsPerDay = useMemo(() => {
    if (!trend.length) return 0;
    const sum = trend.reduce((acc, p) => acc + (p.units || 0), 0);
    return sum / trend.length;
  }, [trend]);

  const bestDay = useMemo(() => {
    if (!trend.length) return null;
    let best = trend[0];
    for (const p of trend) {
      if ((p.revenue ?? 0) > (best.revenue ?? 0)) best = p;
    }
    return best;
  }, [trend]);

  // ---------- Simple “analysis” cards ----------
  const analysis = useMemo(() => {
    if (!trend.length) {
      return {
        weekend: "Nema dovoljno podataka da se izračuna vikend efekat.",
        weekdays: "Dodaj još simuliranih prodaja pa ćemo izvući trend.",
        recommendation: "Generiši report (Month) da dobiješ trend + top listu.",
      };
    }

    const isWeekend = (iso: string) => {
      // iso: YYYY-MM-DD
      const d = new Date(iso + "T00:00:00");
      const day = d.getDay(); // 0 Sun, 6 Sat
      return day === 0 || day === 6;
    };

    const weekendPoints = trend.filter((p) => isWeekend(p.label));
    const weekdayPoints = trend.filter((p) => !isWeekend(p.label));

    const avg = (arr: TrendPoint[], key: "units" | "revenue") => {
      if (!arr.length) return 0;
      return arr.reduce((acc, p) => acc + (p[key] || 0), 0) / arr.length;
    };

    const wUnits = avg(weekendPoints, "units");
    const dUnits = avg(weekdayPoints, "units");

    const wRev = avg(weekendPoints, "revenue");
    const dRev = avg(weekdayPoints, "revenue");

    const pct = (a: number, b: number) => {
      if (b === 0) return 0;
      return ((a - b) / b) * 100;
    };

    const weekendMsg =
      weekendPoints.length && weekdayPoints.length
        ? `Vikendom je prosečno ${fmtInt.format(wUnits)} jedinica (${pct(wUnits, dUnits).toFixed(
            0
          )}% vs radni dani) i ${fmtMoney.format(wRev)} prihoda (${pct(wRev, dRev).toFixed(
            0
          )}% vs radni dani).`
        : "Nema dovoljno dana (vikend + radni) da se uporedi vikend efekat.";

    const weekdaysMsg =
      weekdayPoints.length
        ? `Radnim danima prosečno: ${fmtInt.format(dUnits)} jedinica i ${fmtMoney.format(dRev)} prihoda.`
        : "Nema podataka za radne dane.";

    const rec =
      bestDay
        ? `Preporuka: fokus na dane poput ${bestDay.label} (najveći prihod: ${fmtMoney.format(
            bestDay.revenue
          )}).`
        : "Preporuka: generiši report (Month) da dobiješ najjače dane.";

    return { weekend: weekendMsg, weekdays: weekdaysMsg, recommendation: rec };
  }, [trend, bestDay, fmtInt, fmtMoney]);

  const hasCharts = trendForCharts.length > 0;

  return (
    <div className="app-bg">
      <div className="app-shell">
        <div className="app-header">
          <div>
            <h1 className="app-title">Sales Analytics</h1>
            <p className="app-subtitle">Izveštaji prodaje • trendovi • top • PDF</p>
          </div>
        </div>

        {/* Controls + Latest list */}
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Generate report</h3>

            <div className="row">
              <select
                className="select"
                value={period}
                onChange={(e) => setPeriod(e.target.value as Period)}
              >
                <option value="WEEK">Week</option>
                <option value="MONTH">Month</option>
                <option value="YEAR">Year</option>
                <option value="TOTAL">Total</option>
              </select>

              <button className="btn btn-primary" onClick={generate} disabled={loading}>
                {loading ? "Generating..." : "Generate"}
              </button>

              <button className="btn" onClick={refresh}>
                Refresh
              </button>
            </div>

            {error && <p className="error">{error}</p>}

            <div className="sep" />
            <p className="muted">
              Savet: “Month” je najbolji za demo — dobiješ i trend i top listu.
            </p>
          </div>

          <div className="card">
            <h3 className="card-title">Latest reports</h3>

            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Period</th>
                  <th>Revenue</th>
                  <th>Units</th>
                  <th>Orders</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="badge">#{r.id}</span>
                    </td>
                    <td>{r.period}</td>
                    <td>
                      {/* listReports vraća string "2760.00" */}
                      {fmtMoney.format(Number(r.totalsRevenue ?? 0))}
                    </td>
                    <td>{fmtInt.format(Number(r.totalsUnits ?? 0))}</td>
                    <td>{fmtInt.format(Number(r.totalsOrders ?? 0))}</td>
                    <td>
                      <button className="btn" onClick={() => exportPdf(r.id)}>
                        Export PDF
                      </button>
                    </td>
                  </tr>
                ))}

                {reports.length === 0 && (
                  <tr>
                    <td colSpan={6} className="muted">
                      No reports yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="sep" />
            <p className="muted">
              PDF export radi kroz gateway: <code>GET /analytics-data/analytics/reports/:id/pdf</code>
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid-4" style={{ marginTop: 16 }}>
          <div className="card">
            <h3 className="card-title">Total revenue</h3>
            <div style={{ fontSize: 26, fontWeight: 700 }}>{fmtMoney.format(totals.revenue || 0)}</div>
            <p className="muted">Ukupno za izabrani period</p>
          </div>

          <div className="card">
            <h3 className="card-title">Total units</h3>
            <div style={{ fontSize: 26, fontWeight: 700 }}>{fmtInt.format(totals.units || 0)}</div>
            <p className="muted">Broj prodatih jedinica</p>
          </div>

          <div className="card">
            <h3 className="card-title">Avg / day</h3>
            <div style={{ fontSize: 26, fontWeight: 700 }}>
              {hasCharts ? fmtInt.format(Math.round(avgUnitsPerDay)) : "-"}
            </div>
            <p className="muted">Prosečno jedinica dnevno</p>
          </div>

          <div className="card">
            <h3 className="card-title">Best day</h3>
            <div style={{ fontSize: 18, fontWeight: 700 }}>
              {bestDay ? bestDay.label : "-"}
            </div>
            <p className="muted">
              {bestDay ? `Prihod: ${fmtMoney.format(bestDay.revenue)}` : "Nema podataka"}
            </p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid-2" style={{ marginTop: 16 }}>
          <div className="card">
            <h3 className="card-title">Sales trend (units)</h3>

            {!hasCharts ? (
              <p className="muted">
                Nema trend podataka. Klikni <b>Generate</b> da dobiješ trend.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={trendForCharts}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: any, name: any) =>
                      name === "units" ? [fmtInt.format(Number(value)), "units"] : [value, name]
                    }
                  />
                  <Line type="monotone" dataKey="units" stroke="#38bdf8" dot />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="card">
            <h3 className="card-title">Sales trend (revenue)</h3>

            {!hasCharts ? (
              <p className="muted">
                Nema trend podataka. Klikni <b>Generate</b> da dobiješ trend.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={trendForCharts}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: any, name: any) =>
                      name === "revenue" ? [fmtMoney.format(Number(value)), "revenue"] : [value, name]
                    }
                  />
                  <Bar dataKey="revenue" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Trend Analysis + Top */}
        <div className="grid-2" style={{ marginTop: 16 }}>
          <div className="card">
            <h3 className="card-title">Analiza trenda prodaje</h3>

            <div className="sep" />

            <div style={{ display: "grid", gap: 10 }}>
              <div className="card" style={{ background: "rgba(255,255,255,0.03)" }}>
                <h4 style={{ margin: 0 }}>Vikend efekat</h4>
                <p className="muted" style={{ marginTop: 6 }}>
                  {analysis.weekend}
                </p>
              </div>

              <div className="card" style={{ background: "rgba(255,255,255,0.03)" }}>
                <h4 style={{ margin: 0 }}>Radni dani</h4>
                <p className="muted" style={{ marginTop: 6 }}>
                  {analysis.weekdays}
                </p>
              </div>

              <div className="card" style={{ background: "rgba(255,255,255,0.03)" }}>
                <h4 style={{ margin: 0 }}>Preporuka</h4>
                <p className="muted" style={{ marginTop: 6 }}>
                  {analysis.recommendation}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title">
              Top {Math.min(10, top10.length)} parfema{" "}
              <span className="badge" style={{ marginLeft: 8 }}>
                prikazano {top10.length}
              </span>
            </h3>

            <div className="sep" />

            {top10.length === 0 ? (
              <p className="muted">
                Nema top liste. Klikni <b>Generate</b> da dobiješ Top parfeme.
              </p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 70 }}>#</th>
                    <th>Naziv</th>
                    <th>Units</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {top10.slice(0, 10).map((t, idx) => (
                    <tr key={t.perfumeId ?? idx}>
                      <td>
                        <span className="badge">#{idx + 1}</span>
                      </td>
                      <td>{t.name}</td>
                      <td>{fmtInt.format(t.units)}</td>
                      <td>{fmtMoney.format(t.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <div className="sep" />
            <p className="muted">
              Top lista dolazi iz <b>poslednje generisanog izveštaja</b> (ne iz “Latest reports” liste),
              jer list endpoint vraća samo totals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
