import { Router } from "express";

import {
  changeAdminPassword,
} from "../controllers/password.controller";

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
  changePasswordSchema,
} from "../validators/password.validator";

const router = Router();

router.put(
  "/change",
  authMiddleware,
  adminMiddleware,
  validate(changePasswordSchema),
  changeAdminPassword
);

export default router;
