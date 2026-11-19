import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z
    .coerce
    .number()
    .int("Product ID must be a whole number.")
    .positive("Product ID must be greater than 0."),

  quantity: z
    .coerce
    .number()
    .int("Quantity must be a whole number.")
    .positive("Quantity must be greater than 0."),
});

export const updateCartSchema = z.object({
  quantity: z
    .coerce
    .number()
    .int("Quantity must be a whole number.")
    .positive("Quantity must be greater than 0."),
});
