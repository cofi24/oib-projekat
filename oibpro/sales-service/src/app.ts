import "reflect-metadata";
import express from "express";
import { env } from "./config/env";
import { AppDataSource } from "./database/data-source";
import { seedSales } from "./database/seed";
import salesRoutes from "./modules/sales/routes/salesRoutes";

const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok", service: "sales" }));

app.use("/sales", salesRoutes);

AppDataSource.initialize()
  .then(async () => {
    await seedSales();

    app.listen(env.port, () => {
      console.log(`Sales service running on port ${env.port}`);
    });
  })
  .catch((err) => {
    console.error("DB init failed:", err);
  });
