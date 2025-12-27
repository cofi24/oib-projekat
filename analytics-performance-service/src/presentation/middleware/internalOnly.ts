import type { RequestHandler } from "express";
import { env } from "../../config/env";

export const internalOnly: RequestHandler = (req, res, next) => {
  const key = req.header("x-internal-key");
  if (!key) return res.status(401).json({ error: "MISSING_INTERNAL_KEY" });
  if (key !== env.internalKey) return res.status(403).json({ error: "INVALID_INTERNAL_KEY" });
  next();
};
