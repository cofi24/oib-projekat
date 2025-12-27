import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "../config/env";
import { Warehouse } from "../modules/storage/entities/Warehouse";
import { Package } from "../modules/storage/entities/Package";
import { PackageItem } from "../modules/storage/entities/PackageItem";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: env.dbHost,
  port: env.dbPort,
  username: env.dbUser,
  password: env.dbPass,
  database: env.dbName,
  entities: [Warehouse, Package, PackageItem],
  synchronize: true,
});
