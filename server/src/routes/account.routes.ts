import { Router } from "express";
import { changePassword } from "../controllers/account.controller";
import { adminOnly, protect } from "../middleware/auth";
import { makeLimiter } from "../middleware/limiters";

const router = Router();

router.put(
  "/password",
  protect,
  adminOnly,
  makeLimiter(15 * 60 * 1000, 5, "Too many attempts. Try again in 15 minutes."),
  changePassword,
);

export default router;
