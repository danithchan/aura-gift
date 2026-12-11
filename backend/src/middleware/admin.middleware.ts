import { Request, Response, NextFunction } from "express";
import prisma from "../lib/prisma";

export const adminMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.user?.userId;

  if (req.user?.role !== "ADMIN" || !userId) {
    return res.status(403).json({
      message: "Admin access required",
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (user?.role !== "ADMIN") {
      return res.status(403).json({
        message: "Admin access required",
      });
    }

    return next();
  } catch (error) {
    console.error("Failed to verify admin access:", error);

    return res.status(500).json({
      message: "Unable to verify admin access.",
    });
  }
};