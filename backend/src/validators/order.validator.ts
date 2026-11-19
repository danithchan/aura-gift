import { z } from "zod";

export const createOrderSchema = z.object({
  shippingAddress: z
    .string({
      message: "Shipping address is required.",
    })
    .trim()
    .min(5, "Shipping address must be at least 5 characters.")
    .max(500, "Shipping address is too long."),

  phone: z
    .string({
      message: "Phone number is required.",
    })
    .trim()
    .min(8, "Phone number must be at least 8 characters.")
    .max(30, "Phone number is too long."),

  paymentMethod: z.enum(["COD", "ABA"]).default("COD"),

  deliveryArea: z
    .enum(["PHNOM_PENH", "PROVINCE"])
    .default("PHNOM_PENH"),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
  ]),
});