import { Router } from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
  cancelMyOrder,
} from "../controllers/order.controller";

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
  createOrderSchema,
  updateOrderStatusSchema,
} from "../validators/order.validator";

const router = Router();

// CREATE ORDER
router.post(
  "/",
  authMiddleware,
  validate(createOrderSchema),
  createOrder
);

// GET MY ORDERS
router.get(
  "/my-orders",
  authMiddleware,
  getMyOrders
);

// GET ORDER BY ID
router.get(
  "/:id",
  authMiddleware,
  getOrderById
);
// CANCEL MY ORDER (customer)
router.put(
  "/:id/cancel",
  authMiddleware,
  cancelMyOrder
);
// UPDATE ORDER STATUS
router.put(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  validate(updateOrderStatusSchema),
  updateOrderStatus
);

// GET ALL ORDERS
router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getAllOrders
);

export default router;
