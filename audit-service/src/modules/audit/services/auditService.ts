import { auditRepository } from "../repositories/auditRepository";
import { AuditLog, AuditType } from "../entities/AuditLog";

export async function createLog(
  type: AuditType,
  description: string
): Promise<AuditLog> {
  const repo = auditRepository();
  const log = repo.create({ type, description });
  return repo.save(log);
}

export async function getAllLogs(): Promise<AuditLog[]> {
  return auditRepository().find({
    order: { createdAt: "DESC" },
  });
}

export async function deleteLog(id: number): Promise<void> {
  await auditRepository().delete(id);
}
