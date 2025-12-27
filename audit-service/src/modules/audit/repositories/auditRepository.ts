import { AppDataSource } from "../../../database/data-source";
import { AuditLog } from "../entities/AuditLog";

export const auditRepository = () => {
  return AppDataSource.getRepository(AuditLog);
};
