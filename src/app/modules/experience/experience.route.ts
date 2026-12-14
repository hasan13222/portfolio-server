import express from "express";
import { verifyToken } from "../../middleware/auth";
import { experienceController } from "./experience.controller";

const router = express.Router();

router.post("/", verifyToken(), experienceController.addExperience);
router.patch("/:id", verifyToken(), experienceController.updateExperience);
router.delete("/:id", verifyToken(), experienceController.deleteExperience);
router.get("/", experienceController.getExperience);

export const experienceRoutes = router;