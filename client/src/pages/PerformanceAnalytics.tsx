// src/pages/PerformanceAnalytics.tsx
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

type Algo = "BATCH_3_FAST" | "SINGLE_SLOW" | "MIXED";

type SimulateResponse = {
  runId: number;
  createdAt: string;
  algorithm: Algo;
  deliveries: number;
  result: {
    deliveries: number;
    batches: number;
    totalTimeSeconds: number;
    avgPerDeliverySeconds: number;
    throughputPerMinute: number;
  };
  conclusion: string;
};

export default function PerformanceAnalytics() {
  const [algorithm, setAlgorithm] = useState<Algo>("BATCH_3_FAST");
  const [deliveries, setDeliveries] = useState(10);

  const [runs, setRuns] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // poslednji “simulate” response, jer listRuns vraća samo meta (bez result)
  const [lastRun, setLastRun] = useState<SimulateResponse | null>(null);

  const fmtInt = useMemo(() => new Intl.NumberFormat("sr-RS"), []);
  const fmt2 = useMemo(
    () =>
      new Intl.NumberFormat("sr-RS", {
        maximumFractionDigits: 2,
      }),
    []
  );

  async function refresh() {
    setError("");
    const data = await api.perf.listRuns();
    setRuns(data);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function simulate() {
    setLoading(true);
    setError("");
    try {
      const created = (await api.perf.simulate(algorithm, deliveries)) as SimulateResponse;
      setLastRun(created);
      await refresh();
    } catch (e: any) {
      setError(e?.message || "Greška pri simulaciji");
    } finally {
      setLoading(false);
    }
  }

  function exportPdf(runId: number) {
    window.open(api.perf.runPdfUrl(runId), "_blank");
  }

  // ---------- KPIs from lastRun ----------
  const kpis = useMemo(() => {
    if (!lastRun?.result) return null;
    return {
      batches: lastRun.result.batches,
      totalTimeSeconds: lastRun.result.totalTimeSeconds,
      avgPerDeliverySeconds: lastRun.result.avgPerDeliverySeconds,
      throughputPerMinute: lastRun.result.throughputPerMinute,
    };
  }, [lastRun]);

  // ---------- Charts ----------
  // napravi “step” chart: za svaku batch tačku, kumulativno vreme raste
  const timeSeries = useMemo(() => {
    if (!lastRun?.result) return [];
    const batches = Math.max(1, Number(lastRun.result.batches || 0));
    const total = Number(lastRun.result.totalTimeSeconds || 0);
    const perBatch = batches > 0 ? total / batches : 0;

    const pts: Array<{ batch: number; time: number }> = [];
    for (let i = 1; i <= batches; i++) {
      pts.push({ batch: i, time: Number((i * perBatch).toFixed(3)) });
    }
    return pts;
  }, [lastRun]);

  const metricsBar = useMemo(() => {
    if (!lastRun?.result) return [];
    return [
      { key: "batches", label: "Batches", value: lastRun.result.batches },
      { key: "totalTimeSeconds", label: "Total time (s)", value: lastRun.result.totalTimeSeconds },
      { key: "avgPerDeliverySeconds", label: "Avg / delivery (s)", value: lastRun.result.avgPerDeliverySeconds },
      { key: "throughputPerMinute", label: "Throughput / min", value: lastRun.result.throughputPerMinute },
    ];
  }, [lastRun]);

  const hasRun = !!lastRun;

  // ---------- Helper: human-friendly analysis ----------
  const analysis = useMemo(() => {
    if (!lastRun?.result) {
      return {
        efficiency: "Pokreni simulaciju da dobiješ metričke rezultate.",
        load: "Nema podataka o opterećenju dok ne pokreneš simulaciju.",
        recommendation: "Za demo: probaj BATCH_3_FAST i uporedi sa SINGLE_SLOW na istom broju isporuka.",
      };
    }

    const r = lastRun.result;
    const eff = r.avgPerDeliverySeconds <= 0.5
      ? "Visoka efikasnost: mali prosečan trošak po isporuci."
      : r.avgPerDeliverySeconds <= 1.5
      ? "Srednja efikasnost: ima prostora za optimizaciju."
      : "Niska efikasnost: prosečno vreme po isporuci je visoko.";

    const load =
      r.throughputPerMinute >= 200
        ? "Sistem dobro podnosi opterećenje (visok throughput)."
        : r.throughputPerMinute >= 100
        ? "Umeren throughput — stabilno, ali može brže."
        : "Nizak throughput — usko grlo u algoritmu / batch veličini.";

    const rec =
      lastRun.algorithm === "SINGLE_SLOW"
        ? "Preporuka: pređi na batch pristup za veći throughput."
        : lastRun.algorithm === "MIXED"
        ? "Preporuka: testiraj stabilnost — uporedi sa čistim BATCH_3_FAST."
        : "Preporuka: povećaj broj deliveries (npr 100) da vidiš ponašanje pod opterećenjem.";

    return { efficiency: eff, load, recommendation: rec };
  }, [lastRun]);

  return (
    <div className="app-bg">
      <div className="app-shell">
        <div className="app-header">
          <div>
            <h1 className="app-title">Performance Analytics</h1>
            <p className="app-subtitle">Simulacije logistike • efikasnost • PDF</p>
          </div>
        </div>

        {/* Controls + Runs list */}
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Run simulation</h3>

            <div className="row">
              <select
                className="select"
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value as Algo)}
              >
                <option value="BATCH_3_FAST">BATCH_3_FAST (3 per batch, 0.5s)</option>
                <option value="SINGLE_SLOW">SINGLE_SLOW (1 per batch, 2.5s)</option>
                <option value="MIXED">MIXED</option>
              </select>

              <input
                className="input"
                type="number"
                min={1}
                value={deliveries}
                onChange={(e) => setDeliveries(Number(e.target.value))}
                placeholder="Deliveries"
              />

              <button className="btn btn-primary" onClick={simulate} disabled={loading}>
                {loading ? "Running..." : "Run"}
              </button>

              <button className="btn" onClick={refresh}>
                Refresh
              </button>
            </div>

            {error && <p className="error">{error}</p>}

            <div className="sep" />
            <p className="muted">Zaključak simulacije se čuva u bazi i može se izvesti kao PDF.</p>
          </div>

          <div className="card">
            <h3 className="card-title">Simulation runs</h3>

            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Algorithm</th>
                  <th>Deliveries</th>
                  <th>Conclusion</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="badge">#{r.id}</span>
                    </td>
                    <td>{r.algorithm}</td>
                    <td>{fmtInt.format(Number(r.deliveries ?? 0))}</td>
                    <td className="muted">{r.conclusion}</td>
                    <td>
                      <button className="btn" onClick={() => exportPdf(r.id)}>
                        Export PDF
                      </button>
                    </td>
                  </tr>
                ))}

                {runs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="muted">
                      No runs yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="sep" />
            <p className="muted">
              PDF export radi kroz gateway: <code>GET /analytics-performance/performance/runs/:id/pdf</code>
            </p>
          </div>
        </div>

        {/* KPI row */}
        <div className="grid-4" style={{ marginTop: 16 }}>
          <div className="card">
            <h3 className="card-title">Batches</h3>
            <div style={{ fontSize: 26, fontWeight: 700 }}>
              {hasRun ? fmtInt.format(kpis?.batches ?? 0) : "-"}
            </div>
            <p className="muted">Broj batch-eva</p>
          </div>

          <div className="card">
            <h3 className="card-title">Total time</h3>
            <div style={{ fontSize: 26, fontWeight: 700 }}>
              {hasRun ? `${fmt2.format(kpis?.totalTimeSeconds ?? 0)}s` : "-"}
            </div>
            <p className="muted">Ukupno trajanje</p>
          </div>

          <div className="card">
            <h3 className="card-title">Avg / delivery</h3>
            <div style={{ fontSize: 26, fontWeight: 700 }}>
              {hasRun ? `${fmt2.format(kpis?.avgPerDeliverySeconds ?? 0)}s` : "-"}
            </div>
            <p className="muted">Prosek po isporuci</p>
          </div>

          <div className="card">
            <h3 className="card-title">Throughput</h3>
            <div style={{ fontSize: 26, fontWeight: 700 }}>
              {hasRun ? fmtInt.format(kpis?.throughputPerMinute ?? 0) : "-"}
            </div>
            <p className="muted">Isporuka / minut</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid-2" style={{ marginTop: 16 }}>
          <div className="card">
            <h3 className="card-title">Processing time (per batch)</h3>

            {!hasRun ? (
              <p className="muted">
                Nema podataka. Klikni <b>Run</b> da dobiješ grafikon vremena obrade.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={timeSeries}>
                  <XAxis dataKey="batch" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: any) => [`${fmt2.format(Number(value))}s`, "time"]}
                  />
                  <Line type="monotone" dataKey="time" stroke="#38bdf8" dot />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="card">
            <h3 className="card-title">Key metrics</h3>

            {!hasRun ? (
              <p className="muted">
                Nema podataka. Klikni <b>Run</b> da dobiješ metrike.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={metricsBar}>
                  <XAxis dataKey="label" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: any, name: any) => [fmt2.format(Number(value)), name]}
                  />
                  <Bar dataKey="value" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* “Analysis” blocks */}
        <div className="card" style={{ marginTop: 16 }}>
          <h3 className="card-title">Zaključak analize</h3>
          <div className="sep" />

          <div style={{ display: "grid", gap: 10 }}>
            <div className="card" style={{ background: "rgba(255,255,255,0.03)" }}>
              <h4 style={{ margin: 0 }}>Efikasnost</h4>
              <p className="muted" style={{ marginTop: 6 }}>
                {analysis.efficiency}
              </p>
            </div>

            <div className="card" style={{ background: "rgba(255,255,255,0.03)" }}>
              <h4 style={{ margin: 0 }}>Opterećenje</h4>
              <p className="muted" style={{ marginTop: 6 }}>
                {analysis.load}
              </p>
            </div>

            <div className="card" style={{ background: "rgba(255,255,255,0.03)" }}>
              <h4 style={{ margin: 0 }}>Preporuka</h4>
              <p className="muted" style={{ marginTop: 6 }}>
                {analysis.recommendation}
              </p>
            </div>
          </div>

          <div className="sep" />
          <p className="muted">
            Napomena: grafikoni se crtaju iz <b>poslednje pokrenute simulacije</b>, jer list endpoint vraća samo
            sažetak (id/algorithm/deliveries/conclusion).
          </p>
        </div>
      </div>
    </div>
  );
}
