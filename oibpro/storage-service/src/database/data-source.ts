import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "../config/env";
import { Warehouse } from "../modules/storage/entities/Warehouse";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: env.dbHost,
  port: env.dbPort,
  username: env.dbUser,
  password: env.dbPass,
  database: env.dbName,
  entities: [Warehouse],
  synchronize: true,
});
