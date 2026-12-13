import { Router } from "express";
import multer from "multer";

import { getPoster, updatePoster } from "../controllers/poster.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { adminMiddleware } from "../middleware/admin.middleware";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];

    if (allowed.includes(file.mimetype)) {
      callback(null, true);
      return;
    }

    // Same message the global error handler in app.ts already catches
    callback(
      new Error("Only JPEG, PNG, WEBP, and GIF images are allowed.")
    );
  },
});

// Public
router.get("/", getPoster);

// Admin only
router.put(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  updatePoster
);

export default router;