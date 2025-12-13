// src/db/db.ts
import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "samsungssd1234",
  database: "korisnici",
  connectionLimit: 10
});
