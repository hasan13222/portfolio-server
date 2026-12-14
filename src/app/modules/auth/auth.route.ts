import { authController } from "./auth.controller";
import { verifyToken } from "../../middleware/auth";
import express from "express";

const router = express.Router();

router.post("/register", verifyToken(), authController.signup);
router.post("/login", authController.login);

export const authRoutes = router;
