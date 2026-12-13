import express, {
  Request,
  Response,
  NextFunction,
} from "express";

import cors from "cors";

import helmet from "helmet";

import rateLimit from "express-rate-limit";

import multer from "multer";

// ==========================================
// ROUTES
// ==========================================

import categoryRoutes from "./routes/category.routes";

import productRoutes from "./routes/product.routes";

import authRoutes from "./routes/auth.routes";

import userRoutes from "./routes/user.routes";

import cartRoutes from "./routes/cart.routes";

import orderRoutes from "./routes/order.routes";

import promotionRoutes from "./routes/promotionRoutes";

import uploadRoutes from "./routes/uploadRoutes";

import dashboardRoutes from "./routes/dashboardRoutes";

import settingsRoutes from "./routes/settingsRoutes";

import passwordRoutes from "./routes/passwordRoutes";

import heroImageRoutes from "./routes/heroImage.routes";
import favoriteRoutes from "./routes/favorite.routes";
import posterRoutes from "./routes/poster.routes";
// ==========================================
// APP
// ==========================================

const app = express();

// ==========================================
// BASIC MIDDLEWARE
// ==========================================

app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

// ==========================================
// CORS
// ==========================================
app.set("trust proxy", 1);
const configuredOrigins = (process.env.FRONTEND_URL ?? "")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean)
  .map((url) => {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      throw new Error("FRONTEND_URL entries must use HTTP or HTTPS.");
    }

    return parsedUrl.origin;
  });

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://localhost:5174",
  ...configuredOrigins,
]);

app.use(
  cors({
    origin: (
      origin,
      callback
    ) => {
      // Allow requests without Origin
      // such as Postman or server-to-server requests.
      if (!origin) {
        return callback(
          null,
          true
        );
      }

      if (allowedOrigins.has(origin)) {
        return callback(
          null,
          true
        );
      }

      return callback(
        new Error(
          "Not allowed by CORS"
        )
      );
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// ==========================================
// HELMET
// ==========================================

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// ==========================================
// GLOBAL API RATE LIMIT
// ==========================================

const apiLimiter =
  rateLimit({
    windowMs:
      15 * 60 * 1000,

    max: 1000,

    standardHeaders: true,

    legacyHeaders: false,

    message: {
      message:
        "Too many requests. Please try again later.",
    },
  });

app.use(
  "/api",
  apiLimiter
);

// ==========================================
// API ROUTES
// ==========================================

// Products
app.use(
  "/api/products",
  productRoutes
);

// Categories
app.use(
  "/api/categories",
  categoryRoutes
);

// Authentication
app.use(
  "/api/auth",
  authRoutes
);

// Users
app.use(
  "/api/users",
  userRoutes
);

// Cart
app.use(
  "/api/cart",
  cartRoutes
);

// Orders
app.use(
  "/api/orders",
  orderRoutes
);

// Promotions
app.use(
  "/api/promotions",
  promotionRoutes
);

// Upload
app.use(
  "/api/upload",
  uploadRoutes
);

// Dashboard
app.use(
  "/api/dashboard",
  dashboardRoutes
);

// Settings
app.use(
  "/api/settings",
  settingsRoutes
);

// Password
app.use(
  "/api/password",
  passwordRoutes
);
app.use(
  "/api/hero-images",
  heroImageRoutes
);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/poster", posterRoutes);
// ==========================================
// HEALTH CHECK
// ==========================================

app.get(
  "/health",
  (_req: Request, res: Response) => {
    return res.status(200).json({
      status: "ok",
    });
  }
);

app.get(
  "/",
  (
    req: Request,
    res: Response
  ) => {
    return res.status(200).json({
      message:
        "Chiro API is running 🎁",
    });
  }
);

// ==========================================
// 404 HANDLER
// ==========================================

app.use(
  (
    req: Request,
    res: Response
  ) => {
    return res.status(404).json({
      message:
        "Route not found.",
    });
  }
);

// ==========================================
// MULTER + GLOBAL ERROR HANDLER
// ==========================================

app.use(
  (
    error: any,
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    // ========================================
    // MULTER ERROR
    // ========================================

    if (
      error instanceof
      multer.MulterError
    ) {
      // File larger than 5MB
      if (
        error.code ===
        "LIMIT_FILE_SIZE"
      ) {
        return res.status(400).json({
          message:
            "Image file is too large. Maximum size is 5MB.",
        });
      }

      return res.status(400).json({
        message:
          "Image upload failed.",
      });
    }

    // ========================================
    // INVALID IMAGE TYPE
    // ========================================

    if (
      error?.message ===
      "Only JPEG, PNG, WEBP, and GIF images are allowed."
    ) {
      return res.status(400).json({
        message:
          "Invalid image type. Only JPEG, PNG, WEBP, and GIF images are allowed.",
      });
    }

    // ========================================
    // CORS ERROR
    // ========================================

    if (
      error?.message ===
      "Not allowed by CORS"
    ) {
      return res.status(403).json({
        message:
          "Request origin is not allowed.",
      });
    }

    // ========================================
    // OTHER SERVER ERRORS
    // ========================================

    console.error(
      "❌ Global error:",
      error
    );

    return res.status(500).json({
      message:
        "Internal server error.",
    });
  }
);

// ==========================================
// EXPORT
// ==========================================

export default app;
