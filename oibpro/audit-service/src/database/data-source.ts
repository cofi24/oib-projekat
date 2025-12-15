import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "../config/env";
import { AuditLog } from "../modules/audit/entities/AuditLog";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: env.dbHost,
  port: env.dbPort,
  username: env.dbUser,
  password: env.dbPass,
  database: env.dbName,
  entities: [AuditLog],
  synchronize: true,
});
