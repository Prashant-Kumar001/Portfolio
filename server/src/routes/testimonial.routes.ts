import { Router } from "express";
import {
  adminListTestimonials,
  createTestimonial,
  deleteTestimonial,
  listTestimonials,
  updateTestimonial,
} from "../controllers/testimonial.controller";
import { adminOnly, protect } from "../middleware/auth";

const router = Router();
const admin = [protect, adminOnly];

router.get("/", listTestimonials);

router.get("/admin/all", ...admin, adminListTestimonials);
router.post("/", ...admin, createTestimonial);
router.put("/:id", ...admin, updateTestimonial);
router.delete("/:id", ...admin, deleteTestimonial);

export default router;
