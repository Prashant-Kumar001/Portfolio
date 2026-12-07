import { Router } from "express";
import { getGithub } from "../controllers/github.controller";

const router = Router();
router.get("/", getGithub);

export default router;
