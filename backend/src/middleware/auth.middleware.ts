import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "Authorization token is required",
      });
    }

    // Expected format: Bearer <token>
    const parts = authHeader.trim().split(/\s+/);

    if (
      parts.length !== 2 ||
      parts[0].toLowerCase() !== "bearer" ||
      !parts[1]
    ) {
      return res.status(401).json({
        message: "Invalid authorization format. Expected: Bearer <token>",
      });
    }

    // Remove stray quotes
    const token = parts[1].replace(/^["']|["']$/g, "");

    if (!token || token === "undefined" || token === "null") {
      console.error("❌ Token is empty / undefined / null");
      return res.status(401).json({ message: "Invalid token" });
    }

    // JWT must be xxx.yyy.zzz
    if (token.split(".").length !== 3) {
      console.error("❌ Malformed token");
      return res.status(401).json({ message: "Invalid token" });
    }

    const JWT_SECRET = process.env.JWT_SECRET;

    if (!JWT_SECRET) {
      console.error("❌ JWT_SECRET is not defined");
      return res.status(500).json({
        message: "Server authentication configuration is missing.",
      });
    }

    // Verifies signature and expiry
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (typeof decoded === "string") {
      console.error("❌ Invalid JWT payload type");
      return res.status(401).json({ message: "Invalid token payload" });
    }

    const payload = decoded as JwtPayload & {
      userId?: number;
      role?: string;
    };

    if (
      typeof payload.userId !== "number" ||
      !Number.isInteger(payload.userId) ||
      payload.userId <= 0
    ) {
      console.error("❌ Invalid JWT userId");
      return res.status(401).json({ message: "Invalid token payload" });
    }

    if (payload.role !== "USER" && payload.role !== "ADMIN") {
      console.error("❌ Invalid JWT role");
      return res.status(401).json({ message: "Invalid token payload" });
    }

    req.user = {
      ...payload,
      userId: payload.userId,
      role: payload.role,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: "Token has expired" });
    }

    if (error instanceof jwt.NotBeforeError) {
      return res.status(401).json({ message: "Token not active yet" });
    }

    if (error instanceof jwt.JsonWebTokenError) {
      console.error("❌ INVALID JWT:", error.message);
      return res.status(401).json({ message: "Invalid token" });
    }

    console.error("❌ Authentication error:", error);
    return res.status(401).json({ message: "Authentication failed" });
  }
};