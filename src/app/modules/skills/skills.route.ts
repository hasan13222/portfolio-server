import express from "express";
import { skillController } from "./skills.controller";

const router = express.Router();

router.post("/", skillController.addSkill);
router.patch("/:id", skillController.updateSkill);
router.delete("/:id", skillController.deleteSkill);
router.get("/", skillController.getSkill);

export const skillRoutes = router;