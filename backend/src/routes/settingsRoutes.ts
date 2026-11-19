import { Router } from "express";

import {
  getSettings,
  updateSettings,
} from "../controllers/settings.controller";

import { authMiddleware } from "../middleware/auth.middleware";
import { adminMiddleware } from "../middleware/admin.middleware";

const router = Router();

// Get settings
router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getSettings
);

// Update settings
router.put(
  "/",
  authMiddleware,
  adminMiddleware,
  updateSettings
);

export default router;
