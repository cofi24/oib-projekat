import "reflect-metadata";
import express from "express";
import { AppDataSource } from "./database/data-source";
import storageRoutes from "./modules/storage/routes/storageRoutes";
import { env } from "node:process";
import { seedStorage } from "./database/seed";


const app = express();
app.use(express.json());
app.use("/storage", storageRoutes);

AppDataSource.initialize().then(async () => {
  await seedStorage();

  app.listen(env.port, () => {
    console.log(`Storage service running on port ${env.port}`);
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "storage" });
});
