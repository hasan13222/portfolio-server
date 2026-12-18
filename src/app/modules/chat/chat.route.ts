import express from "express";
import { rateLimit } from "express-rate-limit";
import { StatusCodes } from "http-status-codes";
import { chatController } from "./chat.controller";

const router = express.Router();

// Per server instance (memory store), like /contact. Also protects the shared free model quota.
const chatLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(StatusCodes.TOO_MANY_REQUESTS).json({
      success: false,
      message: "Too many questions. Please try again later.",
    });
  },
});

// Public on purpose: site visitors have no token. Read-only tools, guarded by the rate limit.
router.post("/", chatLimiter, chatController.ask);

export const chatRoutes = router;
