import { Request, Response } from "express";
import prisma from "../lib/prisma";
import {
  createPaginationMetadata,
  hasPaginationQuery,
  parsePaginationRequest,
} from "../utils/pagination";

export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get profile",
    });
  }
};
export const updateProfile = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;

    const { name, phone, address } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        name,
        phone,
        address,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update profile",
    });
  }
};
// ==========================================
// ADMIN - GET ALL USERS
// ==========================================

export const getUsers = async (
  req: Request,
  res: Response,
) => {
  try {
    if (hasPaginationQuery(req.query)) {
      const request = parsePaginationRequest(
        req.query,
        20,
      );
      const search =
        typeof req.query.search === "string"
          ? req.query.search.trim()
          : "";
      const where = search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
              {
                email: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
              {
                phone: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {};

      const [
        roleCounts,
        totalOrders,
        filteredCount,
      ] = await Promise.all([
        prisma.user.groupBy({
          by: ["role"],
          _count: {
            id: true,
          },
        }),
        prisma.order.count(),
        search
          ? prisma.user.count({ where })
          : Promise.resolve(null),
      ]);
      const summary = {
        totalUsers: roleCounts.reduce(
          (total, role) => total + role._count.id,
          0,
        ),
        adminUsers:
          roleCounts.find((role) => role.role === "ADMIN")
            ?._count.id ?? 0,
        customerUsers:
          roleCounts.find((role) => role.role === "USER")
            ?._count.id ?? 0,
        totalOrders,
      };
      const totalRecords =
        filteredCount ?? summary.totalUsers;
      const pagination = createPaginationMetadata(
        request,
        totalRecords,
      );
      const users = await prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          address: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              orders: true,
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
        data: users,
        pagination,
        summary,
      });
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        createdAt: true,
        updatedAt: true,

        _count: {
          select: {
            orders: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json(users);
  } catch (error) {
    console.error(
      "Get users error:",
      error,
    );

    return res.status(500).json({
      message: "Failed to get users",
    });
  }
};

// ==========================================
// ADMIN - GET USER BY ID
// ==========================================

export const getUserById = async (
  req: Request,
  res: Response,
) => {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id,
      },

      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        createdAt: true,
        updatedAt: true,

        _count: {
          select: {
            orders: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.json(user);
  } catch (error) {
    console.error(
      "Get user by ID error:",
      error,
    );

    return res.status(500).json({
      message: "Failed to get user",
    });
  }
};
