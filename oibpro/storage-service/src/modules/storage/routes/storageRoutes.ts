import { Router } from "express";
import { AppDataSource } from "../../../database/data-source";
import { Warehouse } from "../entities/Warehouse";

const router = Router();

router.get("/warehouses", async (req, res) => {
  const repo = AppDataSource.getRepository(Warehouse);
  const data = await repo.find();
  res.json(data);
});

export default router;