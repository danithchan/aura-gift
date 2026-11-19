import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

// ==========================================
// AUTH MIDDLEWARE
// ==========================================

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // ========================================
    // GET AUTHORIZATION HEADER
    // ========================================

    const authHeader = req.headers.authorization;

    console.log(
      "🔐 Backend Authorization:",
      authHeader ? "Bearer [TOKEN]" : "MISSING"
    );

    // ========================================
    // CHECK HEADER
    // ========================================

    if (!authHeader) {
      return res.status(401).json({
        message: "Authorization token is required",
      });
    }

    // ========================================
    // CHECK BEARER FORMAT
    // ========================================

    const parts = authHeader.trim().split(/\s+/);

    console.log(
      "📦 Backend Authorization parts:",
      parts.length,
      parts[0]
    );

    if (
      parts.length !== 2 ||
      parts[0].toLowerCase() !== "bearer" ||
      !parts[1]
    ) {
      return res.status(401).json({
        message: "Invalid authorization format. Expected: Bearer <token>",
      });
    }

    // ========================================
    // CLEAN TOKEN (remove stray quotes)
    // ========================================

    const token = parts[1].replace(/^["']|["']$/g, "");

    if (!token || token === "undefined" || token === "null") {
      console.error("❌ Token is empty / undefined / null");

      return res.status(401).json({
        message: "Invalid token",
      });
    }

    // ========================================
    // CHECK JWT STRUCTURE (must be xxx.yyy.zzz)
    // ========================================

    const tokenParts = token.split(".");

    if (tokenParts.length !== 3) {
      console.error(
        "❌ Malformed token. Parts:",
        tokenParts.length,
        "| Length:",
        token.length,
        "| Starts with:",
        token.slice(0, 10)
      );

      return res.status(401).json({
        message: "Invalid token",
      });
    }

    // ========================================
    // GET JWT SECRET
    // ========================================

    const JWT_SECRET = process.env.JWT_SECRET;

    if (!JWT_SECRET) {
      console.error("❌ JWT_SECRET is not defined");

      return res.status(500).json({
        message: "Server authentication configuration is missing.",
      });
    }

    // ========================================
    // VERIFY JWT (also checks exp automatically)
    // ========================================

    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    });

    // ========================================
    // JWT MUST BE AN OBJECT
    // ========================================

    if (typeof decoded === "string") {
      console.error("❌ Invalid JWT payload type");

      return res.status(401).json({
        message: "Invalid token payload",
      });
    }

    const payload = decoded as JwtPayload & {
      userId?: number;
      role?: string;
    };

    // ========================================
    // VALIDATE USER ID
    // ========================================

    if (
      typeof payload.userId !== "number" ||
      !Number.isInteger(payload.userId) ||
      payload.userId <= 0
    ) {
      console.error("❌ Invalid JWT userId");

      return res.status(401).json({
        message: "Invalid token payload",
      });
    }

    // ========================================
    // VALIDATE ROLE
    // ========================================

    if (payload.role !== "USER" && payload.role !== "ADMIN") {
      console.error("❌ Invalid JWT role");

      return res.status(401).json({
        message: "Invalid token payload",
      });
    }

    // ========================================
    // SUCCESS
    // ========================================

    console.log("✅ JWT verified successfully");
    console.log("👤 User ID:", payload.userId);
    console.log("🛡️ User Role:", payload.role);

    // ========================================
    // ATTACH USER TO REQUEST
    // ========================================

    req.user = {
      ...payload,
      userId: payload.userId,
      role: payload.role,
    };

    next();
  } catch (error) {
    // ========================================
    // HANDLE JWT ERRORS
    // ========================================

    if (error instanceof jwt.TokenExpiredError) {
      console.error("❌ TOKEN EXPIRED");

      return res.status(401).json({
        message: "Token has expired",
      });
    }

    if (error instanceof jwt.NotBeforeError) {
      console.error("❌ TOKEN NOT ACTIVE YET");

      return res.status(401).json({
        message: "Token not active yet",
      });
    }

    if (error instanceof jwt.JsonWebTokenError) {
      console.error("❌ INVALID JWT:", error.message);

      return res.status(401).json({
        message: "Invalid token",
      });
    }

    console.error("❌ Authentication error:", error);

    return res.status(401).json({
      message: "Authentication failed",
    });
  }
};