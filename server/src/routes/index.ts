import { Router } from "express";
import analyticsRoutes from "./analytics.routes";
import authRoutes from "./auth.routes";
import commentRoutes from "./comment.routes";
import contactRoutes from "./contact.routes";
import newsletterRoutes from "./newsletter.routes";
import postRoutes from "./post.routes";
import projectRoutes from "./project.routes";
import statsRoutes from "./stats.routes";
import testimonialRoutes from "./testimonial.routes";
import uploadRoutes from "./upload.routes";

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok", time: new Date().toISOString(), yourIp: req.ip }));
router.use("/auth", authRoutes);
router.use("/projects", projectRoutes);
router.use("/posts", postRoutes);
router.use("/upload", uploadRoutes);
router.use("/contact", contactRoutes);
router.use("/newsletter", newsletterRoutes);
router.use("/comments", commentRoutes);
router.use("/testimonials", testimonialRoutes);
router.use("/stats", statsRoutes);
router.use("/analytics", analyticsRoutes);

export default router;