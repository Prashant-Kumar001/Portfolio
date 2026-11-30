import { Router } from "express";
import { getStats } from "../controllers/stats.controller";
import { adminOnly, protect } from "../middleware/auth";

const router = Router();
router.get("/", protect, adminOnly, getStats);

export default router;
