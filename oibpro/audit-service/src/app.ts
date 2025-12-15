import "reflect-metadata";
import express from "express";
import { AppDataSource } from "./database/data-source";
import auditRoutes from "./modules/audit/routes/auditRoutes";

const app = express();
app.use(express.json());

app.use("/audit", auditRoutes);

AppDataSource.initialize().then(() => {
  app.listen(4002, () => {
    console.log("Audit service running on port 4002");
  });
});
