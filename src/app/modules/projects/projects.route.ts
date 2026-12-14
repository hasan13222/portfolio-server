import express from "express";
import { verifyToken } from "../../middleware/auth";
import { projectController } from "./projects.controller";

const router = express.Router();

router.post("/", verifyToken(), projectController.addProject);
router.patch("/:id", verifyToken(), projectController.updateProject);
router.delete("/:id", verifyToken(), projectController.deleteProject);
router.get("/", projectController.getProject);

export const projectRoutes = router;