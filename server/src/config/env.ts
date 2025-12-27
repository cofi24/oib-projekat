import dotenv from "dotenv";
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),

  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    pass: process.env.DB_PASS || "",
    name: process.env.DB_NAME || "korisnici",
  },

  jwtSecret: process.env.JWT_SECRET || "CHANGE_ME",

  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
};
