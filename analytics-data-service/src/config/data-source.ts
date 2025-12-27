import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "./env";
import { SaleRecord } from "../domain/entities/SaleRecord";
import { SalesReport } from "../domain/entities/SalesReport";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: env.db.host,
  port: env.db.port,
  username: env.db.user,
  password: env.db.pass,
  database: env.db.name,
  entities: [SaleRecord, SalesReport],
  synchronize: true, // OK za projekat
  logging: false,
});
