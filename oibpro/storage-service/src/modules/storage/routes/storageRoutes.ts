import { Router } from "express";
import { AppDataSource } from "../../../database/data-source";
import { Warehouse } from "../entities/Warehouse";
import { Package, PackageStatus } from "../entities/Package";
import { PackageItem } from "../entities/PackageItem";

import { getDispatchStrategy } from "../services/dispatch/dispatchFactory";
import { sleep } from "../services/dispatch/sleep";
import { UserRole } from "../services/dispatch/DispatchStrategy";
import { auditLog } from "../../../clients/auditClient";


const router = Router();
/**
 * Debug / sanity routes
 */
router.get("/ping", (req, res) => res.json({ ok: true }));


/**
 * Warehouses 
 */
router.get("/warehouses", async (req, res) => {
  const repo = AppDataSource.getRepository(Warehouse);
  const data = await repo.find();
  res.json(data);
});

/**
 * Receive packages into warehouse
 * POST /storage/packages/receive
 * Body: {warehouseId: number, perfumeIds: number[]}
 */

router.post("/packages/receive", async (req, res) => {
  try {
    const { warehouseId, perfumeIds } = req.body;

    // 1) Validacija
    if (!warehouseId || typeof warehouseId !== "number") {
      return res.status(400).json({ message: "warehouseId must be a number" });
    }
    if (!Array.isArray(perfumeIds) || perfumeIds.length === 0) {
      return res.status(400).json({ message: "perfumeIds must be a non-empty array" });
    }
    if (!perfumeIds.every((x) => Number.isInteger(x) && x > 0)) {
      return res.status(400).json({ message: "perfumeIds must be positive integers" });
    }

    const warehouseRepo = AppDataSource.getRepository(Warehouse);
    const packageRepo = AppDataSource.getRepository(Package);

    // 2) Proveri skladište
    const warehouse = await warehouseRepo.findOne({ where: { id: warehouseId } });
    if (!warehouse) {
      await auditLog("WARN", "RECEIVE_FAILED_WAREHOUSE_NOT_FOUND", { warehouseId });
      return res.status(404).json({ message: "Warehouse not found" });
    }

    // 3) Proveri kapacitet
    const currentCount = await packageRepo.count({
      where: { warehouse: { id: warehouseId } as any },
    });

    if (currentCount >= warehouse.maxPackages) {
      return res.status(409).json({ message: "Warehouse is full" });
    }

    // 4) Kreiraj Package + items
    const pkg = packageRepo.create({
      status: PackageStatus.IN_WAREHOUSE,
      warehouse,
      items: perfumeIds.map((id: number) => {
        const item = new PackageItem();
        item.perfumeId = id;
        return item;
      }),
    });

    // 5) Save (cascade će snimiti i items)
    const saved = await packageRepo.save(pkg);

    // 6) Ucitaj sa relacijama da bismo vratili perfumeIds u response
    const savedFull = await packageRepo.findOne({
      where: { id: saved.id },
      relations: ["items", "warehouse"],
    });

    await auditLog("INFO", "RECEIVE_SUCCESS", {
      warehouseId: savedFull!.warehouse!.id,
      packageId: savedFull!.id,
      perfumeIds: savedFull!.items.map((i) => i.perfumeId),
    });


    // 6) Odgovor (u response-u vrati perfumeIds radi testiranja)
    return res.status(201).json({
      id: savedFull!.id,
      status: savedFull!.status,
      warehouseId: savedFull!.warehouse!.id,
      perfumeIds: savedFull!.items.map((i) => i.perfumeId), 
    });
  } catch (err) {
    console.error(err);
    await auditLog("ERROR", "RECEIVE_ERROR", { message: String(err) });
    return res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * Dispatch packages out of warehouse (with DI strategy by role)
 * POST /storage/packages/dispatch
 * Headers: x-user-role: manager|seller (privremeno)
 * Body: { warehouseId: number, countRequested: number}
 */
router.post("/packages/dispatch", async (req, res) => {
  try {
    const { warehouseId, countRequested } = req.body;

    // 1) Uloga (privremeno iz header-a)
    const roleHeader = (req.header("x-user-role") || "seller").toLowerCase();
    const role: UserRole = roleHeader === "manager" ? "manager" : "seller";

    // 2) Validacija
    if (!warehouseId || typeof warehouseId !== "number") {
      return res.status(400).json({ message: "warehouseId must be a number" });
    }
    if (!countRequested || typeof countRequested !== "number" || countRequested <= 0) {
      return res.status(400).json({ message: "countRequested must be a positive number" });
    }

    const warehouseRepo = AppDataSource.getRepository(Warehouse);
    const packageRepo = AppDataSource.getRepository(Package);

    // 3) Proveri skladište
    const warehouse = await warehouseRepo.findOne({ where: { id: warehouseId } });
    if (!warehouse) {
      await auditLog("WARN", "DISPATCH_FAILED_WAREHOUSE_NOT_FOUND", { warehouseId, role });
      return res.status(404).json({ message: "Warehouse not found" });
    }

    // 4) Izaberi strategiju
    const strategy = getDispatchStrategy(role);

    // koliko šaljemo u ovom pozivu
    const countToSend = Math.min(countRequested, strategy.maxPackagesPerRequest);

    await auditLog("INFO", "DISPATCH_REQUEST", {
      warehouseId,
      role,
      requested: countRequested,
      willSend: countToSend,
    delayMs: strategy.delayMs,
    });



    // 5) Simuliraj kašnjenje
    await sleep(strategy.delayMs);

    // 6) Nađi dostupne pakete u tom skladištu
    const packages = await packageRepo.find({
      where: {
        warehouse: { id: warehouseId } as any,
        status: PackageStatus.IN_WAREHOUSE,
      },
      relations: ["items", "warehouse"],
      take: countToSend,
      order: { id: "ASC" },
    });

    if (packages.length === 0) {
      await auditLog("WARN", "DISPATCH_FAILED_NO_PACKAGES", { warehouseId, role });
      return res.status(409).json({ message: "No packages available in warehouse" });
    }

    // 7) Označi ih kao poslate i izbaci iz skladišta
    for (const p of packages) {
      p.status = PackageStatus.SENT;
      p.warehouse = null;
    }
    await packageRepo.save(packages);

    await auditLog("INFO", "DISPATCH_SUCCESS", {
      warehouseId,
      role,
      sent: packages.length,
      packageIds: packages.map((p) => p.id),
    });


    // 8) Response
    return res.json({
      role,
      strategy: {
        maxPackagesPerRequest: strategy.maxPackagesPerRequest,
        delayMs: strategy.delayMs,
      },
      requested: countRequested,
      sent: packages.length,
      packages: packages.map((p) => ({
        id: p.id,
        status: p.status,
        perfumeIds: p.items.map((i) => i.perfumeId),
      })),
    });
  } catch (err) {
    console.error(err);
    await auditLog("ERROR", "DISPATCH_ERROR", { message: String(err) });
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;