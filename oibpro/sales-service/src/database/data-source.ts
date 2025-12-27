import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "../config/env";
import { Perfume } from "../modules/sales/entities/Perfume";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: env.dbHost,
  port: env.dbPort,
  username: env.dbUser,
  password: env.dbPass,
  database: env.dbName,
  synchronize: true,
  logging: false,
  entities: [Perfume],
});
