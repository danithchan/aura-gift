import { Router } from "express";

import {
  authMiddleware,
} from "../middleware/auth.middleware";

import {
  adminMiddleware,
} from "../middleware/admin.middleware";

import {
  validate,
} from "../middleware/validate.middleware";

import {
  createProductSchema,
  updateProductSchema,
} from "../validators/product.validator";

import {
  getProducts,
  getAdminProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller";

const router = Router();

// ==========================================
// GET ALL PRODUCTS
// Public
// ==========================================

router.get(
  "/",
  getProducts
);

router.get(
  "/admin",
  authMiddleware,
  adminMiddleware,
  getAdminProducts
);

// ==========================================
// CREATE PRODUCT
// Admin only + Zod validation
// ==========================================

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  validate(createProductSchema),
  createProduct
);

// ==========================================
// GET PRODUCT BY ID
// Public
// ==========================================

router.get(
  "/:id",
  getProductById
);

// ==========================================
// UPDATE PRODUCT
// Admin only + Zod validation
// ==========================================

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  validate(updateProductSchema),
  updateProduct
);

// ==========================================
// DELETE PRODUCT
// Admin only
// ==========================================

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deleteProduct
);

export default router;
