import { Router } from "express";
import { adminListComments, deleteComment, setCommentStatus } from "../controllers/comment.controller";
import { adminOnly, protect } from "../middleware/auth";

// Moderation only. Public comment endpoints live under /posts/:slug/comments.
const router = Router();
router.use(protect, adminOnly);

router.get("/admin/all", adminListComments);
router.put("/:id", setCommentStatus);
router.delete("/:id", deleteComment);

export default router;
