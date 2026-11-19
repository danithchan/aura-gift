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
      console.error(
        "================================="
      );

      console.error(
        "❌ VALIDATION FAILED"
      );

      console.error(
        "📦 Request Body:",
        req.body
      );

      console.error(
        "❌ Errors:",
        result.error.issues
      );

      console.error(
        "================================="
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