import "dotenv/config";

export const env = {
  port: Number(process.env.PORT ?? 3007),

  db: {
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root",
    pass: process.env.DB_PASS ?? "",
    name: process.env.DB_NAME ?? "izvestaji_performanse",
  },

  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  internalKey: process.env.INTERNAL_KEY ?? "dev-internal-key",
};
