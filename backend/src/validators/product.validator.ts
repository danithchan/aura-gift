import { z } from "zod";

// ==========================================
// CREATE PRODUCT
// ==========================================

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Product name is required.")
    .max(200, "Product name is too long."),

  description: z
    .string()
    .trim()
    .max(2000, "Description is too long.")
    .optional()
    .or(z.literal("")),

  price: z
    .coerce
    .number()
    .positive("Price must be greater than 0."),

  stock: z
    .coerce
    .number()
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative."),

  image: z
    .string()
    .trim()
    .max(2000, "Image URL is too long.")
    .optional()
    .or(z.literal("")),

  categoryId: z
    .coerce
    .number()
    .int("Category ID must be a whole number.")
    .positive("Category ID must be greater than 0."),
});

// ==========================================
// UPDATE PRODUCT
// ==========================================

export const updateProductSchema =
  createProductSchema;
