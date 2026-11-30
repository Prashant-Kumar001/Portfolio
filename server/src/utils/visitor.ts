import { createHash } from "crypto";
import { Request } from "express";
import { env } from "../config/env";

const ID_RE = /^[a-zA-Z0-9-]{16,64}$/;

/** Anonymous random ID the browser generates for itself and sends in a header. Null if missing or malformed. */
export function browserId(req: Request): string | null {
  const id = req.get("x-visitor-id");
  return id && ID_RE.test(id) ? id : null;
}

/**
 * A stable hash for "this visitor". Uses the browser ID when there is one, because IP addresses are unreliable behind
 * proxies. Falls back to IP + user agent for old clients. Extra salt keeps the value private.
 */
export function visitorKey(req: Request, extraSalt = ""): string {
  const base = browserId(req) ?? `${req.ip}|${req.get("user-agent") ?? ""}`;
  return createHash("sha256").update(`${base}|${extraSalt}|${env.JWT_SECRET}`).digest("hex").slice(0, 32);
}
