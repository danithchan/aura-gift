import { Request, Response } from "express";
import prisma from "../lib/prisma";

// GET /api/favorites
// Get current user's favorites
export const getFavorites = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = Number(req.user?.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const favorites = await prisma.favorite.findMany({
      where: {
        userId,
      },
      include: {
        product: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json(favorites);
  } catch (error) {
    console.error("❌ Get favorites error:", error);

    return res.status(500).json({
      message: "Failed to get favorites",
    });
  }
};

// POST /api/favorites/:productId
// Add product to favorites
export const addFavorite = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = Number(req.user?.userId);
    const productId = Number(req.params.productId);

    console.log("❤️ Add favorite");
    console.log("👤 User ID:", userId);
    console.log("📦 Product ID:", productId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    // Check product exists
    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Check if already favorite
    const existingFavorite =
      await prisma.favorite.findUnique({
        where: {
          userId_productId: {
            userId,
            productId,
          },
        },
      });

    if (existingFavorite) {
      return res.status(200).json({
        message: "Product is already in favorites",
        favorite: existingFavorite,
      });
    }

    const favorite = await prisma.favorite.create({
      data: {
        userId,
        productId,
      },
      include: {
        product: true,
      },
    });

    console.log("✅ Favorite created:", favorite.id);

    return res.status(201).json({
      message: "Product added to favorites",
      favorite,
    });
  } catch (error) {
    console.error("❌ Add favorite error:", error);

    return res.status(500).json({
      message: "Failed to add favorite",
    });
  }
};

// DELETE /api/favorites/:productId
// Remove product from favorites
export const removeFavorite = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = Number(req.user?.userId);
    const productId = Number(req.params.productId);

    console.log("💔 Remove favorite");
    console.log("👤 User ID:", userId);
    console.log("📦 Product ID:", productId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const existingFavorite =
      await prisma.favorite.findUnique({
        where: {
          userId_productId: {
            userId,
            productId,
          },
        },
      });

    if (!existingFavorite) {
      return res.status(404).json({
        message: "Favorite not found",
      });
    }

    await prisma.favorite.delete({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    console.log("✅ Favorite removed");

    return res.status(200).json({
      message: "Product removed from favorites",
    });
  } catch (error) {
    console.error("❌ Remove favorite error:", error);

    return res.status(500).json({
      message: "Failed to remove favorite",
    });
  }
};
