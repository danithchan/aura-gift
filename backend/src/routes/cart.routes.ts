import { Router } from "express";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../controllers/cart.controller";

import {
  authMiddleware,
} from "../middleware/auth.middleware";

import {
  validate,
} from "../middleware/validate.middleware";

import {
  addToCartSchema,
  updateCartSchema,
} from "../validators/cart.validator";

const router = Router();

// GET CART
router.get(
  "/",
  authMiddleware,
  getCart
);

// ADD PRODUCT TO CART
router.post(
  "/",
  authMiddleware,
  validate(addToCartSchema),
  addToCart
);

// REMOVE PRODUCT FROM CART
router.delete(
  "/:productId",
  authMiddleware,
  removeCartItem
);

// UPDATE CART ITEM QUANTITY
router.put(
  "/:productId",
  authMiddleware,
  validate(updateCartSchema),
  updateCartItem
);

// CLEAR CART
router.delete(
  "/",
  authMiddleware,
  clearCart
);

export default router;
