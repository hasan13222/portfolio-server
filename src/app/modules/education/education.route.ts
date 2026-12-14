import express from "express";
import { verifyToken } from "../../middleware/auth";
import { educationController } from "./education.controller";

const router = express.Router();

router.post("/", verifyToken(), educationController.addEducation);
router.patch("/:id", verifyToken(), educationController.updateEducation);
router.delete("/:id", verifyToken(), educationController.deleteEducation);
router.get("/", educationController.getEducation);

export const educationRoutes = router;