import express from "express";
import { experienceController } from "./experience.controller";

const router = express.Router();

router.post("/", experienceController.addExperience);
router.patch("/:id", experienceController.updateExperience);
router.delete("/:id", experienceController.deleteExperience);
router.get("/", experienceController.getExperience);

export const experienceRoutes = router;