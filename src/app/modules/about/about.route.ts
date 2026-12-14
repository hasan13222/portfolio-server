import express from "express";
import { personalDetailsController } from "./about.controller";

const router = express.Router();

router.post("/personal-details", personalDetailsController.addPersonalDetails);
router.get("/personal-details", personalDetailsController.getPersonalDetails);

export const personalDetailsRoutes = router;