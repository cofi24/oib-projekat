import { Router } from "express";
import * as controller from "../controllers/auditController";

const router = Router();

router.post("/", controller.createAuditLog);
router.get("/", controller.getAuditLogs);
router.delete("/:id", controller.deleteAuditLog);

export default router;
