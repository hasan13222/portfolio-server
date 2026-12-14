import express from "express";
import { projectController } from "./projects.controller";

const router = express.Router();

router.post("/", projectController.addProject);
router.patch("/:id", projectController.updateProject);
router.delete("/:id", projectController.deleteProject);
router.get("/", projectController.getProject);

export const projectRoutes = router;