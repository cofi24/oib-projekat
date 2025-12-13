// src/app.ts
import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" })); // base64 slike

app.use("/auth", authRoutes);

app.listen(4000, () => console.log("Auth service running on port 4000"));
