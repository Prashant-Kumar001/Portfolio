import { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const allowedOrigins = env.CLIENT_URL.split(",").map((o) => o.trim());

export const CSRF_HEADER = "x-requested-with";
export const CSRF_VALUE = "portfolio-client";

/**
 * CSRF defence for cookie auth across sites:
 * 1. Writes must carry a custom header. Browsers only let whitelisted origins send it (CORS preflight).
 * 2. If the browser sends an Origin header, it must be one of ours.
 */
export function csrfGuard(req: Request, _res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) return next();

  if (req.get(CSRF_HEADER) !== CSRF_VALUE) {
    return next(new ApiError(403, "Missing request header. Use the official client."));
  }

  const origin = req.get("origin");
  if (origin && !allowedOrigins.includes(origin)) {
    return next(new ApiError(403, "Origin not allowed"));
  }
  next();
}
