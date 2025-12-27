import "reflect-metadata";
import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { AppDataSource } from "./config/data-source";
import performanceRoutes from "./presentation/routes/performanceRoutes";
import { seed } from "./seed";

async function main() {
  await AppDataSource.initialize();
  await seed();

  const app = express();
  app.use(express.json({ limit: "2mb" }));
  app.use(cors({ origin: env.corsOrigin }));

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/performance", performanceRoutes);

  app.listen(env.port, () => console.log(`[analytics-performance-service] on :${env.port}`));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
