import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createProxyMiddleware } from "http-proxy-middleware";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

app.use((req, _res, next) => {
  console.log("GATEWAY REQUEST:", req.method, req.originalUrl);
  next();
});

// Auth routes
app.use(
  "/auth",
  createProxyMiddleware({
    target: process.env.AUTH_SERVICE_URL,
    changeOrigin: true,
    // Express skida "/auth", pa ga vraćamo:
    pathRewrite: (path) => `/auth${path}`,
  })
);



// Users routes
app.use(
  "/users",
  createProxyMiddleware({
    target: process.env.USERS_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => `/users${path}`,
  })
);


// Audit routes
app.use(
  "/audit",
  createProxyMiddleware({
    target: process.env.AUDIT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/audit": "" }, // ✅ preporuka
  })
);

// Analytics Data routes
app.use(
  "/analytics-data",
  createProxyMiddleware({
    target: process.env.ANALYTICS_DATA_URL,
    changeOrigin: true,
    pathRewrite: { "^/analytics-data": "" },
  })
);

// Analytics Performance routes
app.use(
  "/analytics-performance",
  createProxyMiddleware({
    target: process.env.ANALYTICS_PERF_URL,
    changeOrigin: true,
    pathRewrite: { "^/analytics-performance": "" },
  })
);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Gateway running on port ${PORT}`);
});
