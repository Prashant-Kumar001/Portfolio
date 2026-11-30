import { Router } from "express";
import { adminListSubscribers, deleteSubscriber, subscribe, unsubscribe } from "../controllers/newsletter.controller";
import { adminOnly, protect } from "../middleware/auth";
import { makeLimiter } from "../middleware/limiters";

const router = Router();
const admin = [protect, adminOnly];

router.post("/subscribe", makeLimiter(60 * 60 * 1000, 10, "Too many attempts. Try again later."), subscribe);
router.post("/unsubscribe", makeLimiter(60 * 60 * 1000, 20, "Too many attempts. Try again later."), unsubscribe);

router.get("/admin/all", ...admin, adminListSubscribers);
router.delete("/:id", ...admin, deleteSubscriber);

export default router;
