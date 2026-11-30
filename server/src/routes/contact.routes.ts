import { Router } from "express";
import { adminListMessages, deleteMessage, setMessageRead, submitMessage } from "../controllers/contact.controller";
import { adminOnly, protect } from "../middleware/auth";
import { makeLimiter } from "../middleware/limiters";

const router = Router();
const admin = [protect, adminOnly];

router.post("/", makeLimiter(60 * 60 * 1000, 5, "Too many messages from this connection. Try again in an hour."), submitMessage);

router.get("/admin/all", ...admin, adminListMessages);
router.put("/:id/read", ...admin, setMessageRead);
router.delete("/:id", ...admin, deleteMessage);

export default router;
