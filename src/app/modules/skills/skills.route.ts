import express from "express";
import { verifyToken } from "../../middleware/auth";
import { skillController } from "./skills.controller";

const router = express.Router();

router.post("/", verifyToken(), skillController.addSkill);
router.patch("/:id", verifyToken(), skillController.updateSkill);
router.delete("/:id", verifyToken(), skillController.deleteSkill);
router.get("/", skillController.getSkill);

export const skillRoutes = router;