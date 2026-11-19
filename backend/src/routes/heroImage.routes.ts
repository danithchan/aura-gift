import { Router } from "express";
import multer from "multer";

import {
  getHeroImages,
  uploadHeroImage,
  deleteHeroImage,
} from "../controllers/heroImage.controller";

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
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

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

// ==========================================
// GET HERO IMAGES
// Public
// ==========================================

router.get(
  "/",
  getHeroImages
);

// ==========================================
// UPLOAD HERO IMAGE
// Admin only
// ==========================================

router.post(
  "/:key",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  uploadHeroImage
);

// ==========================================
// DELETE HERO IMAGE
// Admin only
// ==========================================

router.delete(
  "/:key",
  authMiddleware,
  adminMiddleware,
  deleteHeroImage
);

export default router;
