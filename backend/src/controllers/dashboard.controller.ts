import { Request, Response } from "express";

import prisma from "../lib/prisma";

export const getDashboardStats = async (
  req: Request,
  res: Response
) => {
  try {
    // =========================
    // BASIC COUNTS
    // =========================

    const [
      totalProducts,
      totalCustomers,
      salesResult,
      orderStatusCounts,
      recentOrders,
    ] = await Promise.all([
      prisma.product.count(),

      prisma.user.count({
        where: {
          role: "USER",
        },
      }),

      prisma.order.aggregate({
        _sum: {
          totalAmount: true,
        },
        where: {
          status: "DELIVERED",
        },
      }),

      prisma.order.groupBy({
        by: ["status"],
        _count: {
          id: true,
        },
      }),

      prisma.order.findMany({
        take: 10,

        orderBy: {
          createdAt: "desc",
        },

        select: {
          id: true,
          totalAmount: true,
          status: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },

          items: {
            select: {
              id: true,
              quantity: true,
              price: true,
              product: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                },
              },
            },
          },
        },
      }),
    ]);

    // =========================
    // ORDER STATUS
    // =========================

    const statusSummary = {
      PENDING: 0,
      CONFIRMED: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };

    orderStatusCounts.forEach((item) => {
      statusSummary[item.status] =
        item._count.id;
    });

    const totalOrders = orderStatusCounts.reduce(
      (total, item) => total + item._count.id,
      0,
    );

    // =========================
    // RESPONSE
    // =========================

    return res.json({
      summary: {
        totalProducts,
        totalCustomers,
        totalOrders,
        totalSales:
          Number(
            salesResult._sum.totalAmount
          ) || 0,
      },

      statusSummary,

      recentOrders,
    });
  } catch (error) {
    console.error(
      "Get dashboard stats error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to load dashboard statistics",
    });
  }
};