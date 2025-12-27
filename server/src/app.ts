import express from "express";
import authRoutes from "./modules/auth/routes/authRoutes";
import { env } from "./config/env";
import { AppDataSource } from "./database/data-source";

const app = express();

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));


app.use("/auth", authRoutes);

AppDataSource.initialize()
  .then(() => {
    app.listen(env.port,"127.0.0.1",  () =>
      console.log(`Auth service running on port ${env.port}`)
    );
  })
  .catch((err) => {
    console.error("DB init failed:", err);
    process.exit(1);
  });
