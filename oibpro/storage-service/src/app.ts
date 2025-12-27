import "reflect-metadata";
import express from "express";
import { AppDataSource } from "./database/data-source";
import storageRoutes from "./modules/storage/routes/storageRoutes";
import { env } from "./config/env";
import { seedStorage } from "./database/seed";

const app = express();
app.use(express.json());

// 1) health uvek gore
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "storage" });
});

// 2) mount router
app.use("/storage", storageRoutes);

// 3) init db pa start server
AppDataSource.initialize()
  .then(async () => {
    await seedStorage();

    app.listen(env.port, () => {
      console.log(`Storage service running on port ${env.port}`);
    });
  })
  .catch((err) => {
    console.error("DB init failed:", err);
  });
