import { Router } from "express";

import {
  getFavorites,
  addFavorite,
  removeFavorite,
} from "../controllers/favorite.controller";

import { authMiddleware } from "../middleware/auth.middleware";

const router = Router();

// Get current user's favorites
router.get(
  "/",
  authMiddleware,
  getFavorites
);

// Add product to favorites
router.post(
  "/:productId",
  authMiddleware,
  addFavorite
);

// Remove product from favorites
router.delete(
  "/:productId",
  authMiddleware,
  removeFavorite
);

export default router;
