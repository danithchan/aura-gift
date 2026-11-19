import { Router } from "express";

import {
  getPromotions,
  getActivePromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
} from "../controllers/promotionController";

import {
  authMiddleware,
} from "../middleware/auth.middleware";

import {
  adminMiddleware,
} from "../middleware/admin.middleware";

const router = Router();

// =====================================================
// PUBLIC ROUTES
// =====================================================

// GET all promotions
router.get(
  "/",
  getPromotions
);

// GET active promotions
router.get(
  "/active",
  getActivePromotions
);

// =====================================================
// ADMIN ROUTES
// =====================================================

// CREATE promotion
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  createPromotion
);

// UPDATE promotion
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  updatePromotion
);

// DELETE promotion
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deletePromotion
);

export default router;
