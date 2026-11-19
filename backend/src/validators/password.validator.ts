import { z } from "zod";

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required.")
      .max(100, "Current password is too long."),

    newPassword: z
      .string()
      .min(
        6,
        "New password must be at least 6 characters."
      )
      .max(
        100,
        "New password is too long."
      ),

    confirmPassword: z
      .string()
      .min(
        1,
        "Please confirm your new password."
      ),
  })
  .refine(
    (data) =>
      data.newPassword ===
      data.confirmPassword,
    {
      message:
        "Passwords do not match.",
      path: ["confirmPassword"],
    }
  )
  .refine(
    (data) =>
      data.currentPassword !==
      data.newPassword,
    {
      message:
        "New password must be different from current password.",
      path: ["newPassword"],
    }
  );
