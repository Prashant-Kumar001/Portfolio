import { Router } from "express";
import multer from "multer";
import { uploadImage } from "../controllers/upload.controller";
import { adminOnly, protect } from "../middleware/auth";
import { ApiError } from "../utils/ApiError";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    ALLOWED.has(file.mimetype) ? cb(null, true) : cb(new ApiError(400, "Only JPEG, PNG, WebP or GIF images are allowed")),
});

const router = Router();

router.post("/", protect, adminOnly, upload.single("file"), uploadImage);

export default router;
