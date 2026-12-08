import { Router } from "express";
import { ogDefault, ogPost, ogProject } from "../controllers/og.controller";

const router = Router();

router.get("/default.png", ogDefault);
router.get("/post/:slug.png", ogPost);
router.get("/project/:slug.png", ogProject);

export default router;
