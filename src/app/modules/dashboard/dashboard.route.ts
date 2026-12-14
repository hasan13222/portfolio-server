import express from "express";
import { dashboardController } from "./dashboard.controller";

const router = express.Router();

router.post("/summary", dashboardController.addSummary);
router.get("/summary", dashboardController.getSummary);
// router.get("/projects", dashboardController.);

export const dashboardRoutes = router;
