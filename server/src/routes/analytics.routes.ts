import { Router } from "express";
import { collect, summary } from "../controllers/analytics.controller";
import { adminOnly, protect } from "../middleware/auth";
import { makeLimiter } from "../middleware/limiters";

const router = Router();

router.post("/collect", makeLimiter(60 * 1000, 60, "Too many requests"), collect);
router.get("/summary", protect, adminOnly, summary);

export default router;
