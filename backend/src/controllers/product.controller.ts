import {
  Request,
  Response,
} from "express";

import prisma from "../lib/prisma";
import {
  createPaginationMetadata,
  parsePaginationRequest,
} from "../utils/pagination";

// ==========================================
// PARSE ID
// ==========================================

const parseId = (
  value: string | string[]
) => {
  if (Array.isArray(value)) {
    return null;
  }

  const id = Number(value);

  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {
    return null;
  }

  return id;
};

// ==========================================
// GET ALL PRODUCTS
// ==========================================

export const getProducts = async (
  req: Request,
  res: Response
) => {
  try {
    const products =
      await prisma.product.findMany({
        include: {
          category: true,
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    return res.json(products);
  } catch (error) {
    console.error(
      "Get products error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to get products",
    });
  }
};

export const getAdminProducts = async (
  req: Request,
  res: Response
) => {
  try {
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
              category: {
                is: {
                  name: {
                    contains: search,
                    mode: "insensitive" as const,
                  },
                },
              },
            },
          ],
        }
      : {};

    const [
      totalRecords,
      totalProducts,
      inStockProducts,
      outOfStockProducts,
    ] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.count(),
      prisma.product.count({
        where: {
          stock: {
            gt: 0,
          },
        },
      }),
      prisma.product.count({
        where: {
          stock: 0,
        },
      }),
    ]);
    const pagination = createPaginationMetadata(
      request,
      totalRecords,
    );
    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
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
      data: products,
      pagination,
      summary: {
        totalProducts,
        inStockProducts,
        outOfStockProducts,
      },
    });
  } catch (error) {
    console.error(
      "Get admin products error:",
      error
    );

    return res.status(500).json({
      message: "Failed to get products",
    });
  }
};

// ==========================================
// GET PRODUCT BY ID
// ==========================================

export const getProductById =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const id = parseId(
        req.params.id
      );

      if (!id) {
        return res.status(400).json({
          message:
            "Invalid product ID",
        });
      }

      const product =
        await prisma.product.findUnique({
          where: {
            id,
          },

          include: {
            category: true,
          },
        });

      if (!product) {
        return res.status(404).json({
          message:
            "Product not found",
        });
      }

      return res.json(product);
    } catch (error) {
      console.error(
        "Get product by ID error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to get product",
      });
    }
  };

// ==========================================
// CREATE PRODUCT
// ==========================================

export const createProduct =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const {
        name,
        description,
        price,
        stock,
        image,
        categoryId,
      } = req.body;

      // ========================================
      // CHECK CATEGORY
      // ========================================

      const category =
        await prisma.category.findUnique({
          where: {
            id: categoryId,
          },
        });

      if (!category) {
        return res.status(404).json({
          message:
            "Category not found",
        });
      }

      // ========================================
      // CREATE PRODUCT
      // ========================================

      const product =
        await prisma.product.create({
          data: {
            name,

            description:
              description || null,

            price,

            stock,

            image:
              image || null,

            categoryId,
          },

          include: {
            category: true,
          },
        });

      return res
        .status(201)
        .json(product);
    } catch (error) {
      console.error(
        "Create product error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to create product",
      });
    }
  };

// ==========================================
// UPDATE PRODUCT
// ==========================================

export const updateProduct =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const id = parseId(
        req.params.id
      );

      if (!id) {
        return res.status(400).json({
          message:
            "Invalid product ID",
        });
      }

      const {
        name,
        description,
        price,
        stock,
        image,
        categoryId,
      } = req.body;

      // ========================================
      // CHECK PRODUCT
      // ========================================

      const existingProduct =
        await prisma.product.findUnique({
          where: {
            id,
          },
        });

      if (!existingProduct) {
        return res.status(404).json({
          message:
            "Product not found",
        });
      }

      // ========================================
      // CHECK CATEGORY
      // ========================================

      const category =
        await prisma.category.findUnique({
          where: {
            id: categoryId,
          },
        });

      if (!category) {
        return res.status(404).json({
          message:
            "Category not found",
        });
      }

      // ========================================
      // UPDATE PRODUCT
      // ========================================

      const product =
        await prisma.product.update({
          where: {
            id,
          },

          data: {
            name,

            description:
              description || null,

            price,

            stock,

            image:
              image || null,

            categoryId,
          },

          include: {
            category: true,
          },
        });

      return res.json(product);
    } catch (error) {
      console.error(
        "Update product error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to update product",
      });
    }
  };

// ==========================================
// DELETE PRODUCT
// ==========================================

export const deleteProduct =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const id = parseId(
        req.params.id
      );

      if (!id) {
        return res.status(400).json({
          message:
            "Invalid product ID",
        });
      }

      // ========================================
      // CHECK PRODUCT
      // ========================================

      const existingProduct =
        await prisma.product.findUnique({
          where: {
            id,
          },
        });

      if (!existingProduct) {
        return res.status(404).json({
          message:
            "Product not found",
        });
      }

      // ========================================
      // CHECK CART ITEMS
      // ========================================

      const [cartItemCount, orderItemCount] =
        await Promise.all([
          prisma.cartItem.count({
            where: {
              productId: id,
            },
          }),

          prisma.orderItem.count({
            where: {
              productId: id,
            },
          }),
        ]);

      if (cartItemCount > 0) {
        return res.status(409).json({
          message:
            "This product cannot be deleted because it is currently in a customer's cart.",
        });
      }

      if (orderItemCount > 0) {
        return res.status(409).json({
          message:
            "This product cannot be deleted because it has already been used in an order.",
        });
      }

      // ========================================
      // DELETE PRODUCT
      // ========================================

      await prisma.product.delete({
        where: {
          id,
        },
      });

      return res.status(200).json({
        message:
          "Product deleted successfully",
      });
    } catch (error) {
      console.error(
        "Delete product error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to delete product. Please try again.",
      });
    }
  };
