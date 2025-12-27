import dotenv from "dotenv";
dotenv.config();

export const env = {
  port: Number(process.env.PORT),

  dbHost: process.env.DB_HOST as string,
  dbPort: Number(process.env.DB_PORT),
  dbUser: process.env.DB_USER as string,
  dbPass: process.env.DB_PASS as string,
  dbName: process.env.DB_NAME as string,

  storageUrl: process.env.STORAGE_URL as string,
  analyticsUrl: process.env.ANALYTICS_URL as string,
  auditUrl: process.env.AUDIT_URL as string,
};
