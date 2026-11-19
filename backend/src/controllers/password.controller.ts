import {
  Request,
  Response,
} from "express";

import bcrypt from "bcrypt";

import prisma from "../lib/prisma";

// =====================================================
// CHANGE ADMIN PASSWORD
// =====================================================

export const changeAdminPassword =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      // ==========================================
      // GET ADMIN ID FROM JWT
      // ==========================================

      const userId =
        req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          message: "Unauthorized.",
        });
      }

      // ==========================================
      // GET VALIDATED REQUEST DATA
      // ==========================================

      const {
        currentPassword,
        newPassword,
      } = req.body;

      // ==========================================
      // FIND ADMIN
      // ==========================================

      const admin =
        await prisma.user.findUnique({
          where: {
            id: userId,
          },
        });

      if (!admin) {
        return res.status(404).json({
          message:
            "Admin account not found.",
        });
      }

      // ==========================================
      // CHECK ADMIN ROLE
      // ==========================================

      if (admin.role !== "ADMIN") {
        return res.status(403).json({
          message:
            "Only administrators can change this password.",
        });
      }

      // ==========================================
      // CHECK CURRENT PASSWORD
      // ==========================================

      const passwordMatches =
        await bcrypt.compare(
          currentPassword,
          admin.password
        );

      if (!passwordMatches) {
        return res.status(400).json({
          message:
            "Current password is incorrect.",
        });
      }

      // ==========================================
      // HASH NEW PASSWORD
      // ==========================================

      const hashedPassword =
        await bcrypt.hash(
          newPassword,
          12
        );

      // ==========================================
      // UPDATE PASSWORD
      // ==========================================

      await prisma.user.update({
        where: {
          id: admin.id,
        },
        data: {
          password:
            hashedPassword,
        },
      });

      // ==========================================
      // SUCCESS
      // ==========================================

      return res.status(200).json({
        message:
          "Password changed successfully.",
      });
    } catch (error) {
      console.error(
        "Change admin password error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to change password. Please try again.",
      });
    }
  };
