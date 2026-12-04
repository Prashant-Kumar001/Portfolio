import { Router } from "express";
import {
  exportBackup,
  exportComments,
  exportMessages,
  exportSubscribers,
} from "../controllers/export.controller";
import { adminOnly, protect } from "../middleware/auth";

const router = Router();
router.use(protect, adminOnly);

router.get("/messages.csv", exportMessages);
router.get("/subscribers.csv", exportSubscribers);
router.get("/comments.csv", exportComments);
router.get("/backup.json", exportBackup);

export default router;
