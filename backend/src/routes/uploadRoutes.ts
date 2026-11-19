import { Router } from "express";

import multer from "multer";

import {
  uploadImage,
} from "../controllers/uploadController";

import {
  authMiddleware,
} from "../middleware/auth.middleware";

import {
  adminMiddleware,
} from "../middleware/admin.middleware";

const router = Router();

// ==========================================
// MULTER CONFIGURATION
// ==========================================

const upload = multer({
  // Store uploaded file temporarily in memory
  storage: multer.memoryStorage(),

  // Maximum file size = 5MB
  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  // ========================================
  // FILE TYPE VALIDATION
  // ========================================

  fileFilter: (
    req,
    file,
    callback
  ) => {
    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (
      allowedMimeTypes.includes(
        file.mimetype
      )
    ) {
      callback(null, true);

      return;
    }

    callback(
      new Error(
        "Only JPEG, PNG, WEBP, and GIF images are allowed."
      )
    );
  },
});

router.post(
  "/image",

  authMiddleware,

  adminMiddleware,

  upload.single("image"),

  uploadImage
);

export default router;
