import express from "express";
import { verifyToken } from "../../middleware/auth";
import { dashboardController } from "./dashboard.controller";

const router = express.Router();

router.post("/summary", verifyToken(), dashboardController.addSummary);
router.get("/summary", dashboardController.getSummary);
// router.get("/projects", dashboardController.);

export const dashboardRoutes = router;
