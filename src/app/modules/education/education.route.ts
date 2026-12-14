import express from "express";
import { educationController } from "./education.controller";

const router = express.Router();

router.post("/", educationController.addEducation);
router.patch("/:id", educationController.updateEducation);
router.delete("/:id", educationController.deleteEducation);
router.get("/", educationController.getEducation);

export const educationRoutes = router;