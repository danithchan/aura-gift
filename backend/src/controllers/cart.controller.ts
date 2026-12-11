import {
  Request,
  Response,
} from "express";

import prisma from "../lib/prisma";

import {
  buildPromotionMap,
  getDiscountPercent,
  getDiscountedPrice,
} from "../utils/promotion";

// =====================================================
// CONSTANTS
// =====================================================

const MAX_CART_QUANTITY = 100;

// =====================================================
// PARSE POSITIVE INTEGER
// =====================================================

const parsePositiveInteger = (
  value: unknown
) => {
  const number = Number(value);

  if (
    !Number.isInteger(number) ||
    number <= 0
  ) {
    return null;
  }

  return number;
};

// =====================================================
// GET CART
// =====================================================

export const getCart = async (
  req: Request,
  res: Response
) => {
  try {
    const userId =
      req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const now = new Date();

    // ==========================================
    // GET ONLY CURRENT USER CART
    // ==========================================

    const cart =
      await prisma.cart.findUnique({
        where: {
          userId,
        },

        include: {
          items: {
            include: {
              product: {
                include: {
                  category: true,
                },
              },
            },
          },
        },
      });

    // ==========================================
    // EMPTY CART
    // ==========================================

    if (!cart) {
      return res.json({
        id: null,
        userId,
        items: [],
        subtotal: 0,
        originalSubtotal: 0,
        discountAmount: 0,
        total: 0,
      });
    }

    // ==========================================
    // GET ACTIVE PROMOTIONS
    // ==========================================

    const promotions =
      cart.items.length > 0
        ? await prisma.promotion.findMany({
            where: {
              isActive: true,

              startDate: {
                lte: now,
              },

              endDate: {
                gte: now,
              },

              productId: {
                not: null,
              },
            },
            select: {
              id: true,
              title: true,
              discount: true,
              productId: true,
              image: true,
            },
          })
        : [];

    // ==========================================
    // PRODUCT -> BEST PROMOTION MAP
    // (highest % wins, same rule as the frontend)
    // ==========================================

    const promotionMap = buildPromotionMap(promotions);

    // ==========================================
    // CALCULATE CART TOTAL
    // ==========================================

    let originalSubtotal = 0;
    let subtotal = 0;

    const items = cart.items.map(
      (item) => {
        const originalPrice =
          Number(
            item.product.price
          );

        const promotion =
          promotionMap.get(
            item.productId
          );

        const discountPercent =
          getDiscountPercent(
            promotion?.discount
          );

        const discountedPrice =
          getDiscountedPrice(
            originalPrice,
            promotion?.discount
          );

        const itemOriginalTotal =
          originalPrice *
          item.quantity;

        const itemTotal =
          discountedPrice *
          item.quantity;

        originalSubtotal +=
          itemOriginalTotal;

        subtotal += itemTotal;

        return {
          ...item,

          originalPrice,

          discountedPrice,

          itemOriginalTotal,

          itemTotal,

          promotion: promotion
            ? {
                id: promotion.id,

                title:
                  promotion.title,

                discount:
                  promotion.discount,

                discountPercent,

                image:
                  promotion.image,
              }
            : null,
        };
      }
    );

    const discountAmount =
      originalSubtotal -
      subtotal;

    return res.json({
      ...cart,

      items,

      originalSubtotal,

      subtotal,

      discountAmount,

      total: subtotal,
    });
  } catch (error) {
    console.error(
      "Get cart error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to get cart",
    });
  }
};

// =====================================================
// ADD TO CART
// =====================================================

export const addToCart = async (
  req: Request,
  res: Response
) => {
  try {
    const userId =
      req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // ==========================================
    // VALIDATE PRODUCT ID
    // ==========================================

    const productId =
      parsePositiveInteger(
        req.body.productId
      );

    if (!productId) {
      return res.status(400).json({
        message:
          "Product ID must be a positive integer",
      });
    }

    // ==========================================
    // VALIDATE QUANTITY
    // ==========================================

    const requestedQuantity =
      parsePositiveInteger(
        req.body.quantity ?? 1
      );

    if (!requestedQuantity) {
      return res.status(400).json({
        message:
          "Quantity must be a positive integer",
      });
    }

    if (
      requestedQuantity >
      MAX_CART_QUANTITY
    ) {
      return res.status(400).json({
        message:
          `Maximum ${MAX_CART_QUANTITY} items can be added at once`,
      });
    }

    // ==========================================
    // FIND PRODUCT
    // ==========================================

    const product =
      await prisma.product.findUnique({
        where: {
          id: productId,
        },
      });

    if (!product) {
      return res.status(404).json({
        message:
          "Product not found",
      });
    }

    // ==========================================
    // CHECK STOCK
    // ==========================================

    if (product.stock <= 0) {
      return res.status(400).json({
        message:
          "Product is out of stock",
      });
    }

    if (
      requestedQuantity >
      product.stock
    ) {
      return res.status(400).json({
        message:
          `Only ${product.stock} items available in stock`,
      });
    }

    // ==========================================
    // FIND OR CREATE USER CART
    // ==========================================

    let cart =
      await prisma.cart.findUnique({
        where: {
          userId,
        },
      });

    if (!cart) {
      cart =
        await prisma.cart.create({
          data: {
            userId,
          },
        });
    }

    // ==========================================
    // FIND EXISTING CART ITEM
    // ==========================================

    const existingItem =
      await prisma.cartItem.findUnique({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId,
          },
        },
      });

    // ==========================================
    // UPDATE EXISTING ITEM
    // ==========================================

    if (existingItem) {
      const newQuantity =
        existingItem.quantity +
        requestedQuantity;

      if (
        newQuantity >
        MAX_CART_QUANTITY
      ) {
        return res.status(400).json({
          message:
            `Maximum ${MAX_CART_QUANTITY} items are allowed for one product in the cart`,
        });
      }

      if (
        newQuantity >
        product.stock
      ) {
        return res.status(400).json({
          message:
            `Only ${product.stock} items available in stock`,
        });
      }

      const updatedItem =
        await prisma.cartItem.update({
          where: {
            id: existingItem.id,
          },

          data: {
            quantity: newQuantity,
          },

          include: {
            product: true,
          },
        });

      return res.json({
        message:
          "Product quantity updated in cart",

        item: updatedItem,
      });
    }

    // ==========================================
    // CREATE NEW CART ITEM
    // ==========================================

    const cartItem =
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,

          productId,

          quantity:
            requestedQuantity,
        },

        include: {
          product: true,
        },
      });

    return res
      .status(201)
      .json({
        message:
          "Product added to cart",

        item: cartItem,
      });
  } catch (error) {
    console.error(
      "Add to cart error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to add product to cart",
    });
  }
};

// =====================================================
// UPDATE CART ITEM
// =====================================================

export const updateCartItem =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const userId =
        req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          message:
            "Unauthorized",
        });
      }

      // ========================================
      // VALIDATE PRODUCT ID
      // ========================================

      const productId =
        parsePositiveInteger(
          req.params.productId
        );

      if (!productId) {
        return res.status(400).json({
          message:
            "Invalid product ID",
        });
      }

      // ========================================
      // VALIDATE QUANTITY
      // ========================================

      const newQuantity =
        parsePositiveInteger(
          req.body.quantity
        );

      if (!newQuantity) {
        return res.status(400).json({
          message:
            "Quantity must be a positive integer",
        });
      }

      if (
        newQuantity >
        MAX_CART_QUANTITY
      ) {
        return res.status(400).json({
          message:
            `Maximum ${MAX_CART_QUANTITY} items are allowed for one product in the cart`,
        });
      }

      // ========================================
      // FIND CURRENT USER CART
      // ========================================

      const cart =
        await prisma.cart.findUnique({
          where: {
            userId,
          },
        });

      if (!cart) {
        return res.status(404).json({
          message:
            "Cart not found",
        });
      }

      // ========================================
      // FIND PRODUCT
      // ========================================

      const product =
        await prisma.product.findUnique({
          where: {
            id: productId,
          },
        });

      if (!product) {
        return res.status(404).json({
          message:
            "Product not found",
        });
      }

      // ========================================
      // CHECK STOCK
      // ========================================

      if (
        newQuantity >
        product.stock
      ) {
        return res.status(400).json({
          message:
            `Only ${product.stock} items available in stock`,
        });
      }

      // ========================================
      // FIND CART ITEM
      // ========================================

      const cartItem =
        await prisma.cartItem.findUnique({
          where: {
            cartId_productId: {
              cartId: cart.id,
              productId,
            },
          },
        });

      if (!cartItem) {
        return res.status(404).json({
          message:
            "Cart item not found",
        });
      }

      // ========================================
      // UPDATE CART ITEM
      // ========================================

      const updatedItem =
        await prisma.cartItem.update({
          where: {
            id: cartItem.id,
          },

          data: {
            quantity:
              newQuantity,
          },

          include: {
            product: true,
          },
        });

      return res.json({
        message:
          "Cart item updated",

        item: updatedItem,
      });
    } catch (error) {
      console.error(
        "Update cart item error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to update cart item",
      });
    }
  };

// =====================================================
// REMOVE CART ITEM
// =====================================================

export const removeCartItem =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const userId =
        req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          message:
            "Unauthorized",
        });
      }

      // ========================================
      // VALIDATE PRODUCT ID
      // ========================================

      const productId =
        parsePositiveInteger(
          req.params.productId
        );

      if (!productId) {
        return res.status(400).json({
          message:
            "Invalid product ID",
        });
      }

      // ========================================
      // FIND CURRENT USER CART
      // ========================================

      const cart =
        await prisma.cart.findUnique({
          where: {
            userId,
          },
        });

      if (!cart) {
        return res.status(404).json({
          message:
            "Cart not found",
        });
      }

      // ========================================
      // FIND CART ITEM
      // ========================================

      const cartItem =
        await prisma.cartItem.findUnique({
          where: {
            cartId_productId: {
              cartId: cart.id,
              productId,
            },
          },
        });

      if (!cartItem) {
        return res.status(404).json({
          message:
            "Cart item not found",
        });
      }

      // ========================================
      // DELETE CART ITEM
      // ========================================

      await prisma.cartItem.delete({
        where: {
          id: cartItem.id,
        },
      });

      return res.json({
        message:
          "Cart item removed",
      });
    } catch (error) {
      console.error(
        "Remove cart item error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to remove cart item",
      });
    }
  };

// =====================================================
// CLEAR CART
// =====================================================

export const clearCart = async (
  req: Request,
  res: Response
) => {
  try {
    const userId =
      req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message:
          "Unauthorized",
      });
    }

    // ==========================================
    // FIND CURRENT USER CART
    // ==========================================

    const cart =
      await prisma.cart.findUnique({
        where: {
          userId,
        },
      });

    if (!cart) {
      return res.json({
        message:
          "Cart already empty",
      });
    }

    // ==========================================
    // DELETE ONLY CURRENT USER CART ITEMS
    // ==========================================

    await prisma.cartItem.deleteMany({
      where: {
        cartId: cart.id,
      },
    });

    return res.json({
      message:
        "Cart cleared",
    });
  } catch (error) {
    console.error(
      "Clear cart error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to clear cart",
    });
  }
};
