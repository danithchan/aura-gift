import { Request, Response } from "express";

import prisma from "../lib/prisma";

// GET ALL CATEGORIES
export const getCategories = async (
  req: Request,
  res: Response
) => {
  try {
    const categories =
      await prisma.category.findMany({
        include: {
          _count: {
            select: {
              products: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

    return res.json(categories);
  } catch (error) {
    console.error(
      "Get categories error:",
      error
    );

    return res.status(500).json({
      message: "Failed to get categories",
    });
  }
};

// CREATE CATEGORY
export const createCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const { name, description } = req.body;

    if (
      !name ||
      !String(name).trim()
    ) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    const existingCategory =
      await prisma.category.findUnique({
        where: {
          name: String(name).trim(),
        },
      });

    if (existingCategory) {
      return res.status(400).json({
        message: "Category already exists",
      });
    }

    const category =
      await prisma.category.create({
        data: {
          name: String(name).trim(),
          description:
            description &&
            String(description).trim()
              ? String(description).trim()
              : null,
        },
      });

    return res.status(201).json(category);
  } catch (error) {
    console.error(
      "Create category error:",
      error
    );

    return res.status(500).json({
      message: "Failed to create category",
    });
  }
};

// UPDATE CATEGORY
export const updateCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const { name, description } = req.body;

    if (
      !name ||
      !String(name).trim()
    ) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    const existingCategory =
      await prisma.category.findUnique({
        where: {
          id,
        },
      });

    if (!existingCategory) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    const duplicateCategory =
      await prisma.category.findFirst({
        where: {
          name: String(name).trim(),
          NOT: {
            id,
          },
        },
      });

    if (duplicateCategory) {
      return res.status(400).json({
        message: "Category already exists",
      });
    }

    const category =
      await prisma.category.update({
        where: {
          id,
        },
        data: {
          name: String(name).trim(),
          description:
            description &&
            String(description).trim()
              ? String(description).trim()
              : null,
        },
      });

    return res.json(category);
  } catch (error) {
    console.error(
      "Update category error:",
      error
    );

    return res.status(500).json({
      message: "Failed to update category",
    });
  }
};

// DELETE CATEGORY
export const deleteCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const category =
      await prisma.category.findUnique({
        where: {
          id,
        },
        include: {
          _count: {
            select: {
              products: true,
            },
          },
        },
      });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    if (category._count.products > 0) {
      return res.status(400).json({
        message:
          "This category cannot be deleted because it contains products.",
      });
    }

    await prisma.category.delete({
      where: {
        id,
      },
    });

    return res.json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete category error:",
      error
    );

    return res.status(500).json({
      message: "Failed to delete category",
    });
  }
};
