import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate";
import { internalOnly } from "../middleware/internalOnly";
import { AppDataSource } from "../../config/data-source";
import { SaleRecord } from "../../domain/entities/SaleRecord";
import { SalesReport } from "../../domain/entities/SalesReport";
import { buildSalesReport } from "../../application/reportCalculator";
import { generateSalesReportPdf } from "../../infrastructure/pdf/salesReportPdf";

const router = Router();

// schemas
const ingestSchema = z.object({
  body: z.object({
    soldAt: z.string().datetime(),
    saleType: z.enum(["MALOPRODAJA", "VELEPRODAJA"]),
    paymentMethod: z.enum(["GOTOVINA", "UPLATA", "KARTICA"]),
    items: z.array(
      z.object({
        perfumeId: z.number().int().positive(),
        perfumeName: z.string().min(1).max(120),
        perfumeType: z.enum(["PARFEM", "KOLONJSKA"]),
        ml: z.union([z.literal(150), z.literal(250)]),
        qty: z.number().int().positive(),
        unitPrice: z.number().positive()
      })
    ).min(1),
  }),
});

const reportSchema = z.object({
  body: z.object({
    period: z.enum(["WEEK", "MONTH", "YEAR", "TOTAL"]),
    from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
});

// NOTE: kad gateway bude gotov -> uključi internalOnly na sve rute.
// Za sada možeš da ga komentarišeš ako ti smeta.
// router.use(internalOnly);

router.post("/sales", validate(ingestSchema), async (req, res) => {
  const { soldAt, saleType, paymentMethod, items } = req.body;

  const repo = AppDataSource.getRepository(SaleRecord);
  const dt = new Date(soldAt);

  const entities = items.map((i: any) =>
    repo.create({
      soldAt: dt,
      saleType,
      paymentMethod,
      perfumeId: i.perfumeId,
      perfumeName: i.perfumeName,
      perfumeType: i.perfumeType,
      ml: i.ml,
      qty: i.qty,
      unitPrice: i.unitPrice.toFixed(2),
      lineTotal: (i.unitPrice * i.qty).toFixed(2),
    })
  );

  await repo.save(entities);
  return res.status(201).json({ ok: true, saved: entities.length });
});

router.post("/reports", validate(reportSchema), async (req, res) => {
  const { period, from, to } = req.body;

  const computed = await buildSalesReport({ period, from, to });

  const reportRepo = AppDataSource.getRepository(SalesReport);
  const report = reportRepo.create({
    period,
    from: from ?? null,
    to: to ?? null,
    totalsRevenue: computed.totals.revenue.toFixed(2),
    totalsUnits: computed.totals.units,
    totalsOrders: computed.totals.orders,
    trendJson: JSON.stringify(computed.trend),
    top10Json: JSON.stringify(computed.top10),
    pdfPath: null,
  });

  const saved = await reportRepo.save(report);

  return res.json({
    reportId: saved.id,
    totals: computed.totals,
    trend: computed.trend,
    top10: computed.top10,
  });
});

router.get("/reports", async (_req, res) => {
  const repo = AppDataSource.getRepository(SalesReport);
  const list = await repo.find({ order: { createdAt: "DESC" } });
  return res.json(
    list.map((r) => ({
      id: r.id,
      createdAt: r.createdAt,
      period: r.period,
      from: r.from,
      to: r.to,
      totalsRevenue: r.totalsRevenue,
      totalsUnits: r.totalsUnits,
      totalsOrders: r.totalsOrders,
    }))
  );
});

router.get("/reports/:id", async (req, res) => {
  const id = Number(req.params.id);
  const repo = AppDataSource.getRepository(SalesReport);
  const r = await repo.findOne({ where: { id } });
  if (!r) return res.status(404).json({ error: "NOT_FOUND" });

  return res.json({
    id: r.id,
    createdAt: r.createdAt,
    period: r.period,
    from: r.from,
    to: r.to,
    totals: { revenue: Number(r.totalsRevenue), units: r.totalsUnits, orders: r.totalsOrders },
    trend: JSON.parse(r.trendJson),
    top10: JSON.parse(r.top10Json),
  });
});

router.get("/reports/:id/pdf", async (req, res) => {
  const id = Number(req.params.id);
  const repo = AppDataSource.getRepository(SalesReport);
  const r = await repo.findOne({ where: { id } });
  if (!r) return res.status(404).json({ error: "NOT_FOUND" });

  const pdf = await generateSalesReportPdf(r);

res.setHeader("Content-Type", "application/pdf");
res.setHeader("Content-Disposition", `inline; filename="sales-report-${r.id}.pdf"`);
res.send(pdf);

});

export default router;
