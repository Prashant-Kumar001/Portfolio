import { CookieOptions, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env, isProd } from "../config/env";
import { COOKIE_NAME } from "../middleware/auth";
import { User, UserDoc } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  // Client and API live on different domains in production (Vercel + Render)
  sameSite: isProd ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

const publicUser = (u: UserDoc) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await User.findOne({ email }).select("+password");
  const ok = user ? await user.comparePassword(password) : false;
  if (!user || !ok) throw new ApiError(401, "Invalid email or password");

  const token = jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });

  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({ user: publicUser(user) });
});

export const logout = (_req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: undefined });
  res.json({ message: "Signed out" });
};

export const me = (req: Request, res: Response) => {
  res.json({ user: publicUser(req.user!) });
};
