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
    pathRewrite: {
      "^/": "/auth/",
    },
  })
);


// (kasnije) Users routes
app.use(
  "/users",
  createProxyMiddleware({
    target: process.env.USERS_SERVICE_URL,
    changeOrigin: true,
    
  })
);

// (kasnije) Audit routes
app.use(
  "/audit",
  createProxyMiddleware({
    target: process.env.AUDIT_SERVICE_URL,
    changeOrigin: true,
  })
);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Gateway running on port ${PORT}`);
});
