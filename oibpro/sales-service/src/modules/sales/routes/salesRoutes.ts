import { Router } from "express";
import { AppDataSource } from "../../../database/data-source";
import { Perfume } from "../entities/Perfume";
import { requestDispatchFromStorage } from "../../../clients/storageClient";
import { notifyAnalytics } from "../../../clients/analyticsClient";
import { auditLog } from "../../../clients/auditClient";

const router = Router();

async function dispatchUntilEnough(params: {
  warehouseId: number;
  totalCount: number;         // koliko PAKETA/AMBALAŽA tražimo
  role: "seller" | "manager";
}) {
  const collectedPackages: any[] = [];
  const dispatchCalls: any[] = [];

  let remaining = params.totalCount;

  const maxPerCall = params.role === "manager" ? 3 : 1;
  const maxCalls = Math.ceil(params.totalCount / maxPerCall) + 2;

  for (let i = 0; i < maxCalls && remaining > 0; i++) {
    let result: any;

    try {
      result = await requestDispatchFromStorage({
        warehouseId: params.warehouseId,
        countRequested: remaining,
        role: params.role,
      });
    } catch (e) {
      break;
    }

    dispatchCalls.push(result);

    const packagesFromThisCall: any[] = Array.isArray(result?.packages) ? result.packages : [];

    // ako nije stiglo ništa -> nema više ambalaže
    if (packagesFromThisCall.length === 0 || result?.sent === 0) {
      break;
    }

    // dodaj samo onoliko paketa koliko nam treba
    for (const p of packagesFromThisCall) {
      if (remaining <= 0) break;
      collectedPackages.push(p);
      remaining -= 1; // ✅ 1 paket = 1 ambalaža
    }
  }

  // iz paketa izvuci perfumeIds (za analitiku)
  const collectedPerfumeIds: number[] = collectedPackages.flatMap((p: any) => p.perfumeIds ?? []);

  return {
    collectedPackages,
    collectedPerfumeIds,
    remaining,
    dispatchCalls,
  };
}




/**
 * GET /sales/catalog
 * Vraća sve parfeme iz baze (seedovani).
 */
router.get("/catalog", async (req, res) => {
  const repo = AppDataSource.getRepository(Perfume);
  const perfumes = await repo.find();
  return res.json(perfumes);
});

/**
 * POST /sales/purchase
 * Body primer:
 * {
 *   "warehouseId": 1,
 *   "saleType": "MALOPRODAJA",
 *   "paymentMethod": "GOTOVINA",
 *   "items": [{ "perfumeId": 1, "quantity": 2 }]
 * }
 */
router.post("/purchase", async (req, res) => {
  try {
    const { warehouseId, items, paymentMethod, saleType } = req.body;
    const roleHeader = (req.header("x-user-role") || "seller").toLowerCase();
    const role: "seller" | "manager" = roleHeader === "manager" ? "manager" : "seller";


    // 1) Minimalna validacija
    if (!warehouseId || typeof warehouseId !== "number") {
      await auditLog("WARN", "PURCHASE_FAILED_VALIDATION", { reason: "warehouseId" });
      return res.status(400).json({ message: "warehouseId must be a number" });
    }

    if (!Array.isArray(items) || items.length === 0) {
      await auditLog("WARN", "PURCHASE_FAILED_VALIDATION", { reason: "items" });
      return res.status(400).json({ message: "items must be a non-empty array" });
    }

    // 2) Izračunaj total komada (koliko ambalaža treba)
    const totalCount = items.reduce((sum: number, x: any) => {
      const q = Number(x.quantity || 0);
      return sum + (Number.isFinite(q) ? q : 0);
    }, 0);

    if (totalCount <= 0) {
      await auditLog("WARN", "PURCHASE_FAILED_VALIDATION", { reason: "totalCount" });
      return res.status(400).json({ message: "total quantity must be > 0" });
    }

    // 3) (Opcionalno, ali korisno) Proveri da li perfumeId-ovi postoje u katalogu
    const perfumeRepo = AppDataSource.getRepository(Perfume);
    const ids = items.map((x: any) => Number(x.perfumeId)).filter((x: any) => Number.isInteger(x));
    const found = await perfumeRepo.findByIds(ids as any);
    if (found.length !== ids.length) {
      await auditLog("WARN", "PURCHASE_FAILED_INVALID_PERFUME", { ids });
      return res.status(400).json({ message: "One or more perfumeId is invalid" });
    }

    // 4) Traži ambalažu iz storage dok ne pokupiš koliko treba (po role strategiji)
const dispatchAgg = await dispatchUntilEnough({
  warehouseId,
  totalCount,
  role,
});

const perfumeIdsFromStorage = dispatchAgg.collectedPerfumeIds;
const packagesCount = dispatchAgg.collectedPackages.length;


// Ako nije skupljeno dovoljno ambalaže, vrati smislen response
if (packagesCount < totalCount) {
  const remaining = totalCount - packagesCount;

  await auditLog("WARN", "PURCHASE_PARTIAL_DISPATCH", {
    warehouseId,
    role,
    requestedCount: totalCount,
    receivedCount: packagesCount,
    remaining,
  });

  return res.status(409).json({
    ok: false,
    message: "Not enough packages available in warehouse",
    warehouseId,
    role,
    requestedCount: totalCount,
    receivedCount: packagesCount,
    remaining,
    dispatchMeta: dispatchAgg.dispatchCalls.map((x: any) => ({
      requested: x.requested,
      sent: x.sent,
      strategy: x.strategy,
    })),
  });
}


    // 6) Pozovi analitiku (ne ruši sales ako analitika nije gotova)
    await notifyAnalytics({
      saleType,
      paymentMethod,
      warehouseId,
      items,
      perfumeIdsFromStorage,
    });

    // 7) Audit uspeh (ne ruši ako audit nije gotov)
    await auditLog("INFO", "PURCHASE_SUCCESS", {
      warehouseId,
      totalCount,
      perfumeIdsFromStorage,
      saleType,
      paymentMethod,
    });

    return res.status(201).json({
      ok: true,
      warehouseId,
      role,
      requestedCount: totalCount,
      receivedCount: packagesCount,
      receivedPerfumeIds: dispatchAgg.collectedPerfumeIds,
      dispatchMeta: dispatchAgg.dispatchCalls.map((x: any) => ({
        requested: x.requested,
        sent: x.sent,
        strategy: x.strategy,
      })),
    });
  } catch (err) {
    console.error("[purchase] error:", err);

    await auditLog("ERROR", "PURCHASE_ERROR", { message: String(err) });
    return res.status(500).json({
      message: "Internal server error",
      error: String(err),
});

  }
});

export default router;
