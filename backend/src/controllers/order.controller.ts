
import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { buildPromotionMap, getDiscountedPrice } from "../utils/promotion";
import { calculateShippingFee } from "../utils/shipping";
import { releaseUnpaidOrder } from "../utils/orderStock";
import {
  createPaginationMetadata,
  hasPaginationQuery,
  parsePaginationRequest,
} from "../utils/pagination";

// =====================================================
// CREATE ORDER
// =====================================================

export const createOrder = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;

    const {
      shippingAddress,
      phone,
      paymentMethod = "COD",
      deliveryArea = "PHNOM_PENH",
    } = req.body;

    // Validate user
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate required fields
    if (
      typeof shippingAddress !== "string" ||
      shippingAddress.trim().length < 5 ||
      typeof phone !== "string" ||
      phone.trim().length < 8
    ) {
      return res.status(400).json({
        message: "Valid shipping address and phone are required",
      });
    }

    // Validate payment method
    if (!["COD", "ABA"].includes(paymentMethod)) {
      return res.status(400).json({
        message: "Invalid payment method",
      });
    }

    // Validate delivery area
    if (!["PHNOM_PENH", "PROVINCE"].includes(deliveryArea)) {
      return res.status(400).json({
        message: "Invalid delivery area",
      });
    }

    // Get cart
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Cart is empty",
      });
    }

    // Get active promotions
    const now = new Date();

    const activePromotions = await prisma.promotion.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
        productId: { not: null },
      },
      select: {
        id: true,
        title: true,
        discount: true,
        productId: true,
      },
    });

       const promotionMap = buildPromotionMap(activePromotions);

    // Validate cart quantities
    for (const item of cart.items) {
      if (
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return res.status(400).json({
          message: "Invalid product quantity",
        });
      }
    }

    // Calculate order items
    const orderItems = cart.items.map((item) => {
      const originalPrice = Number(item.product.price);
      const promotion = promotionMap.get(item.productId);

      const finalPrice = promotion
        ? getDiscountedPrice(
            originalPrice,
            promotion.discount
          )
        : originalPrice;

      const itemTotal = finalPrice * item.quantity;

      return {
        productId: item.productId,
        quantity: item.quantity,
        price: finalPrice,
        originalPrice,
        discount: promotion?.discount ?? null,
        promotionId: promotion?.id ?? null,
        promotionTitle: promotion?.title ?? null,
        itemTotal,
      };
    });

    // Calculate original subtotal
    const originalSubtotal = cart.items.reduce(
      (total, item) =>
        total +
        Number(item.product.price) * item.quantity,
      0
    );
    // Items total after discounts (before shipping)
    const itemsTotal = Number(
      orderItems
        .reduce(
          (total, item) =>
            total + Number(item.price) * item.quantity,
          0
        )
        .toFixed(2)
    );

    // Calculate discount amount
    const discountAmount = Number(
      (originalSubtotal - itemsTotal).toFixed(2)
    );

    // Shipping fee (free when items total is $50 or more)
    const shippingFee = calculateShippingFee(
      deliveryArea,
      itemsTotal
    );

    // Final total = items + shipping
    const totalAmount = Number(
      (itemsTotal + shippingFee).toFixed(2)
    );

    // Create order in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // 1. Check and decrease stock
      for (const item of cart.items) {
        const updatedProduct = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: {
              gte: item.quantity,
            },
          },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });

        if (updatedProduct.count === 0) {
          throw new Error(
            `INSUFFICIENT_STOCK:${item.product.name}`
          );
        }
      }

      // 2. Create order
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalAmount,
          shippingFee,
          shippingAddress: shippingAddress.trim(),
          phone: phone.trim(),

          // Save the selected checkout options
          paymentMethod,
          deliveryArea,

          // Payment remains UNPAID by default.
          // ABA payment must be verified separately.
          items: {
            create: orderItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      // 3. Clear cart after successful order creation
      const consumedCartItems = await tx.cartItem.deleteMany({
        where: {
          cartId: cart.id,
          OR: cart.items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
        },
      });

      if (consumedCartItems.count !== cart.items.length) {
        throw new Error("CART_CHANGED");
      }

      return newOrder;
    });

    // Success response
    return res.status(201).json({
      message: "Order created successfully",
      order,
           pricing: {
        originalSubtotal: Number(originalSubtotal.toFixed(2)),
        discountAmount,
        shippingFee,
        totalAmount,
      },
      items: orderItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        originalPrice: Number(item.originalPrice.toFixed(2)),
        finalPrice: Number(item.price.toFixed(2)),
        itemTotal: Number(item.itemTotal.toFixed(2)),
        discount: item.discount,
        promotionId: item.promotionId,
        promotionTitle: item.promotionTitle,
      })),
    });
  } catch (error) {
    console.error("Create order error:", error);

    if (error instanceof Error && error.message === "CART_CHANGED") {
      return res.status(409).json({
        message:
          "Your cart changed or this order was already submitted. Please refresh your cart and try again.",
      });
    }

    if (
      error instanceof Error &&
      error.message.startsWith("INSUFFICIENT_STOCK:")
    ) {
      const productName = error.message.replace(
        "INSUFFICIENT_STOCK:",
        ""
      );

      return res.status(400).json({
        message: `Not enough stock for ${productName}`,
      });
    }

    return res.status(500).json({
      message: "Failed to create order",
    });
  }
};

// =====================================================
// GET MY ORDERS
// =====================================================

export const getMyOrders = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (hasPaginationQuery(req.query)) {
      const request = parsePaginationRequest(
        req.query,
        10,
      );
      const totalRecords = await prisma.order.count({
        where: { userId },
      });
      const pagination = createPaginationMetadata(
        request,
        totalRecords,
      );
      const orders = await prisma.order.findMany({
        where: { userId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
        orderBy: [
          { createdAt: "desc" },
          { id: "desc" },
        ],
        skip:
          (pagination.page - 1) *
          pagination.pageSize,
        take: pagination.pageSize,
      });

      return res.json({
        data: orders,
        pagination,
      });
    }

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json(orders);
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      message: "Failed to get orders",
    });
  }
};

// =====================================================
// GET ORDER BY ID
// =====================================================

export const getOrderById = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;
    const orderId = Number(req.params.id);

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.json(order);
  } catch (error) {
    console.error("Get order error:", error);

    return res.status(500).json({
      message: "Failed to get order",
    });
  }
};
// =====================================================
// UPDATE ORDER STATUS (admin)
// =====================================================

export const updateOrderStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.status === status) {
      return res.status(400).json({
        message: "The order already has this status.",
      });
    }

    // DELIVERED and CANCELLED are final.
    // A cancelled order already gave its stock back,
    // so it must never be reopened.
    if (
      order.status === "DELIVERED" ||
      order.status === "CANCELLED"
    ) {
      return res.status(400).json({
        message: `A ${order.status.toLowerCase()} order cannot be changed.`,
      });
    }

    if (status === "CANCELLED") {
      // Paid orders need a manual refund first
      if (order.paymentStatus !== "UNPAID") {
        return res.status(400).json({
          message:
            "This order is already paid. Refund the customer manually before cancelling.",
        });
      }

      // Cancel + give stock back in ONE transaction
      const cancelled = await prisma.$transaction((tx) =>
        releaseUnpaidOrder(tx, orderId)
      );

      if (!cancelled) {
        return res.status(409).json({
          message:
            "The order could not be cancelled. Please refresh and try again.",
        });
      }
    } else {
      // Update only if the order is still not final
      // (protects against a customer cancelling at the same moment)
      const updated = await prisma.order.updateMany({
        where: {
          id: orderId,
          status: {
            notIn: ["DELIVERED", "CANCELLED"],
          },
        },
        data: {
          status,
        },
      });

      if (updated.count === 0) {
        return res.status(409).json({
          message:
            "The order was changed by someone else. Please refresh and try again.",
        });
      }
    }

    const updatedOrder = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return res.json({
      message: "Order status updated",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      message: "Failed to update order status",
    });
  }
};
// =====================================================
// GET ALL ORDERS
// =====================================================

export const getAllOrders = async (
  req: Request,
  res: Response
) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json(orders);
  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      message: "Failed to get all orders",
    });
  }
};
// =====================================================
// CANCEL MY ORDER (customer)
// =====================================================

export const cancelMyOrder = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;
    const orderId = Number(req.params.id);

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    // Only the owner of the order can cancel it
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    // ABA payments cannot be verified yet, so the shop must handle them
    if (order.paymentMethod !== "COD") {
      return res.status(400).json({
        message:
          "ABA orders cannot be cancelled online. Please contact us.",
      });
    }

    if (
      order.status !== "PENDING" ||
      order.paymentStatus !== "UNPAID"
    ) {
      return res.status(400).json({
        message: "This order can no longer be cancelled.",
      });
    }

    // Cancel + give stock back in ONE transaction.
    // onlyPending protects against an admin confirming at the same moment.
    const cancelled = await prisma.$transaction((tx) =>
      releaseUnpaidOrder(tx, orderId, { onlyPending: true })
    );

    if (!cancelled) {
      return res.status(409).json({
        message: "This order can no longer be cancelled.",
      });
    }

    const updatedOrder = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return res.json({
      message: "Order cancelled",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Cancel order error:", error);

    return res.status(500).json({
      message: "Failed to cancel order",
    });
  }
};
