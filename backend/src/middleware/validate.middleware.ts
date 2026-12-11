import {
  Request,
  Response,
  NextFunction,
} from "express";

import { ZodSchema } from "zod";

export const validate = (
  schema: ZodSchema
) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const result =
      schema.safeParse(req.body);

    if (!result.success) {
      // IMPORTANT: never log req.body here.
      // It can contain passwords. Log only field names and messages.
      console.warn(
        `⚠️ Validation failed: ${req.method} ${req.originalUrl}`,
        result.error.issues.map(
          (issue) =>
            `${issue.path.join(".")}: ${issue.message}`
        )
      );

      return res.status(400).json({
        message: "Validation failed.",

        errors: result.error.issues.map(
          (issue) => ({
            field:
              issue.path.join("."),

            message:
              issue.message,

            code:
              issue.code,
          })
        ),
      });
    }

    req.body = result.data;

    next();
  };
};