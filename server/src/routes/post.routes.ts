import { Router } from "express";
import {
  adminGetPost,
  adminListPosts,
  createPost,
  deletePost,
  getPostBySlug,
  listPosts,
  listTags,
  updatePost,
} from "../controllers/post.controller";
import { createComment, listComments } from "../controllers/comment.controller";
import { getLikeState, toggleLike } from "../controllers/like.controller";
import { adminOnly, protect } from "../middleware/auth";
import { makeLimiter } from "../middleware/limiters";

const router = Router();
const admin = [protect, adminOnly];

router.get("/", listPosts);
router.get("/tags", listTags);

router.get("/admin/all", ...admin, adminListPosts);
router.get("/admin/:id", ...admin, adminGetPost);
router.post("/", ...admin, createPost);
router.put("/:id", ...admin, updatePost);
router.delete("/:id", ...admin, deletePost);

router.get("/:slug/comments", listComments);
router.post("/:slug/comments", makeLimiter(10 * 60 * 1000, 5, "You're commenting too fast. Try again in a few minutes."), createComment);
router.get("/:slug/like", getLikeState);
router.post("/:slug/like", makeLimiter(15 * 60 * 1000, 60, "Too many likes. Try again later."), toggleLike);

router.get("/:slug", getPostBySlug);

export default router;
