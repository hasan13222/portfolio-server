import express from "express";
import { rateLimit } from "express-rate-limit";
import { StatusCodes } from "http-status-codes";
import { contactController } from "./contact.controller";

const router = express.Router();

// Per server instance (memory store), so on Vercel it stops bursts rather than giving a hard cap.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(StatusCodes.TOO_MANY_REQUESTS).json({
      success: false,
      message: "Too many messages. Please try again later.",
    });
  },
});

// Public on purpose: site visitors have no token. Guarded by the rate limit and a honeypot instead.
router.post("/", contactLimiter, contactController.submitContactMessage);

export const contactRoutes = router;
