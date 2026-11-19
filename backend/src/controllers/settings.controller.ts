import { Request, Response } from "express";

import prisma from "../lib/prisma";

// ==========================================
// GET SETTINGS
// ==========================================

export const getSettings = async (
  req: Request,
  res: Response
) => {
  try {
    const settings =
      await prisma.storeSettings.upsert({
        where: {
          id: 1,
        },

        update: {},

        create: {
          id: 1,
          storeName: "CHIRO",
          storeEmail: "hello@chiro.com",
          storePhone: "",
          storeAddress: "Phnom Penh, Cambodia",
          orderNotifications: true,
          promotionNotifications: true,
        },
      });

    return res.status(200).json(settings);
  } catch (error) {
    console.error(
      "Get settings error:",
      error
    );

    return res.status(500).json({
      message: "Failed to load settings.",
    });
  }
};

// ==========================================
// UPDATE SETTINGS
// ==========================================

export const updateSettings = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      storeName,
      storeEmail,
      storePhone,
      storeAddress,
      orderNotifications,
      promotionNotifications,
    } = req.body;

    // ==========================================
    // VALIDATION
    // ==========================================

    if (!storeName?.trim()) {
      return res.status(400).json({
        message: "Store name is required.",
      });
    }

    if (!storeEmail?.trim()) {
      return res.status(400).json({
        message: "Store email is required.",
      });
    }

    // ==========================================
    // UPSERT SETTINGS
    // ==========================================

    const settings =
      await prisma.storeSettings.upsert({
        where: {
          id: 1,
        },

        update: {
          storeName: storeName.trim(),
          storeEmail: storeEmail.trim(),
          storePhone:
            typeof storePhone === "string"
              ? storePhone.trim()
              : "",
          storeAddress:
            typeof storeAddress === "string"
              ? storeAddress.trim()
              : "",
          orderNotifications:
            Boolean(orderNotifications),
          promotionNotifications:
            Boolean(promotionNotifications),
        },

        create: {
          id: 1,
          storeName: storeName.trim(),
          storeEmail: storeEmail.trim(),
          storePhone:
            typeof storePhone === "string"
              ? storePhone.trim()
              : "",
          storeAddress:
            typeof storeAddress === "string"
              ? storeAddress.trim()
              : "",
          orderNotifications:
            Boolean(orderNotifications),
          promotionNotifications:
            Boolean(promotionNotifications),
        },
      });

    return res.status(200).json({
      message: "Settings updated successfully.",
      settings,
    });
  } catch (error) {
    console.error(
      "Update settings error:",
      error
    );

    return res.status(500).json({
      message: "Failed to update settings.",
    });
  }
};
