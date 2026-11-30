import { Router } from "express";
import {
  adminGetProject,
  adminListProjects,
  createProject,
  deleteProject,
  getProjectBySlug,
  listProjects,
  updateProject,
} from "../controllers/project.controller";
import { adminOnly, protect } from "../middleware/auth";

const router = Router();
const admin = [protect, adminOnly];

router.get("/", listProjects);

// Admin routes must come before "/:slug"
router.get("/admin/all", ...admin, adminListProjects);
router.get("/admin/:id", ...admin, adminGetProject);
router.post("/", ...admin, createProject);
router.put("/:id", ...admin, updateProject);
router.delete("/:id", ...admin, deleteProject);

router.get("/:slug", getProjectBySlug);

export default router;
