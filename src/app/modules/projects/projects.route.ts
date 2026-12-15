import express from "express";
import { verifyToken } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequest";
import { projectController } from "./projects.controller";
import { reorderProjectsSchema } from "./projects.validation";

const router = express.Router();

router.post("/", verifyToken(), projectController.addProject);
// Must come before "/:id", or Express reads "reorder" as an id.
router.patch(
  "/reorder",
  verifyToken(),
  validateRequest(reorderProjectsSchema),
  projectController.reorderProjects,
);
router.patch("/:id", verifyToken(), projectController.updateProject);
router.delete("/:id", verifyToken(), projectController.deleteProject);
router.get("/all", verifyToken(), projectController.getAllProjects);
router.get("/", projectController.getProject);

export const projectRoutes = router;
