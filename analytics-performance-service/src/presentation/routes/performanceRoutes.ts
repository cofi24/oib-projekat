import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate";
import { AppDataSource } from "../../config/data-source";
import { PerformanceRun } from "../../domain/entities/PerformanceRun";
import { simulate, conclusionFrom } from "../../application/simulator";
import { generatePerformancePdf } from "../../infrastructure/pdf/performancePdf";

const router = Router();

const simulateSchema = z.object({
  body: z.object({
    algorithm: z.enum(["BATCH_3_FAST", "SINGLE_SLOW", "MIXED"]),
    deliveries: z.number().int().positive(),
  }),
});

// router.use(internalOnly); // uključi kad gateway bude spreman

router.get("/algorithms", (_req, res) => {
  return res.json([
    { key: "BATCH_3_FAST", label: "Batch 3 (0.5s)" },
    { key: "SINGLE_SLOW", label: "Single (2.5s)" },
    { key: "MIXED", label: "Mixed" },
  ]);
});

router.post("/simulate", validate(simulateSchema), async (req, res) => {
  const { algorithm, deliveries } = req.body;

  const result = simulate(algorithm, deliveries);
  const conclusion = conclusionFrom(result);

  const repo = AppDataSource.getRepository(PerformanceRun);
  const run = repo.create({
    algorithm,
    deliveries,
    inputJson: JSON.stringify({ algorithm, deliveries }),
    resultJson: JSON.stringify(result),
    conclusion,
  });

  const saved = await repo.save(run);

  return res.json({
    runId: saved.id,
    createdAt: saved.createdAt,
    algorithm: saved.algorithm,
    deliveries: saved.deliveries,
    result,
    conclusion,
  });
});

router.get("/runs", async (_req, res) => {
  const repo = AppDataSource.getRepository(PerformanceRun);
  const list = await repo.find({ order: { createdAt: "DESC" } });

  return res.json(
    list.map((r) => ({
      id: r.id,
      createdAt: r.createdAt,
      algorithm: r.algorithm,
      deliveries: r.deliveries,
      conclusion: r.conclusion,
    }))
  );
});

router.get("/runs/:id", async (req, res) => {
  const id = Number(req.params.id);
  const repo = AppDataSource.getRepository(PerformanceRun);
  const r = await repo.findOne({ where: { id } });
  if (!r) return res.status(404).json({ error: "NOT_FOUND" });

  return res.json({
    id: r.id,
    createdAt: r.createdAt,
    algorithm: r.algorithm,
    deliveries: r.deliveries,
    input: JSON.parse(r.inputJson),
    result: JSON.parse(r.resultJson),
    conclusion: r.conclusion,
  });
});

router.get("/runs/:id/pdf", async (req, res) => {
  const id = Number(req.params.id);
  const repo = AppDataSource.getRepository(PerformanceRun);
  const r = await repo.findOne({ where: { id } });
  if (!r) return res.status(404).json({ error: "NOT_FOUND" });

  const pdf = await generatePerformancePdf(r); // ✅ await
res.setHeader("Content-Type", "application/pdf");
res.setHeader("Content-Disposition", `attachment; filename="performance-run-${id}.pdf"`);
return res.send(pdf);

});

export default router;
