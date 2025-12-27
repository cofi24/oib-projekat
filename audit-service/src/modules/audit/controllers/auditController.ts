import { Request, Response } from "express";
import * as auditService from "../services/auditService";
import { AuditType } from "../entities/AuditLog";

export async function createAuditLog(req: Request, res: Response) {
  const { type, description } = req.body;

  if (!Object.values(AuditType).includes(type)) {
    return res.status(400).json({ message: "Invalid audit type" });
  }

  const log = await auditService.createLog(type, description);
  res.status(201).json(log);
}

export async function getAuditLogs(req: Request, res: Response) {
  const logs = await auditService.getAllLogs();
  res.json(logs);
}

export async function deleteAuditLog(req: Request, res: Response) {
  await auditService.deleteLog(Number(req.params.id));
  res.status(204).send();
}
