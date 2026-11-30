import { Router } from "express";
import { rss, sharePost, shareProject, sitemap } from "../controllers/seo.controller";

const router = Router();

router.get("/sitemap.xml", sitemap);
router.get("/rss.xml", rss);
router.get("/share/blog/:slug", sharePost);
router.get("/share/projects/:slug", shareProject);

export default router;
