import express from "express";
import { verifyToken } from "../../middleware/auth";
import { personalDetailsController } from "./about.controller";

const router = express.Router();

router.post("/personal-details", verifyToken(), personalDetailsController.addPersonalDetails);
router.get("/personal-details", personalDetailsController.getPersonalDetails);

export const personalDetailsRoutes = router;