import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "./env";
import { PerformanceRun } from "../domain/entities/PerformanceRun";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: env.db.host,
  port: env.db.port,
  username: env.db.user,
  password: env.db.pass,
  database: env.db.name,
  entities: [PerformanceRun],
  synchronize: true,
  logging: false,
});
