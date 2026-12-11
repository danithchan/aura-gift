import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  login,
  register,
} from "../controllers/auth.controller";

import { validate } from "../middleware/validate.middleware";

import {
  loginSchema,
  registerSchema,
} from "../validators/auth.validator";

const router = Router();

// ==========================================
// LOGIN RATE LIMIT
// ==========================================
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,

  // Count only failed logins (401/400...). Successful logins do not use up the limit.
  skipSuccessfulRequests: true,

  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "Too many login attempts. Please try again in 15 minutes.",
  },
});

// ==========================================
// LOGIN
// ==========================================

router.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  login
);

// ==========================================
// REGISTER
// ==========================================

router.post(
  "/register",
  validate(registerSchema),
  register
);

export default router;