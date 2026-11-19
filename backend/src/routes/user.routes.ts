import { Router } from "express";

import {
  getProfile,
  updateProfile,
  getUsers,
  getUserById,
} from "../controllers/user.controller";

import { authMiddleware } from "../middleware/auth.middleware";
import { adminMiddleware } from "../middleware/admin.middleware";

const router = Router();

// ==========================================
// USER - PROFILE
// ==========================================

router.get(
  "/profile",
  authMiddleware,
  getProfile
);

router.put(
  "/profile",
  authMiddleware,
  updateProfile
);

// ==========================================
// ADMIN - USERS
// ==========================================

router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getUsers
);

router.get(
  "/:id",
  authMiddleware,
  adminMiddleware,
  getUserById
);

export default router;