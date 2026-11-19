import {
  Request,
  Response,
} from "express";

import prisma from "../lib/prisma";

// =====================================================
// HELPERS
// =====================================================

const parsePositiveInteger = (
  value: unknown
) => {
  const number = Number(value);

  if (
    !Number.isInteger(number) ||
    number <= 0
  ) {
    return null;
  }

  return number;
};

const parseOptionalProductId = (
  value: unknown
) => {
  // Explicit null / empty string means
  // remove product connection.
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const productId =
    parsePositiveInteger(value);

  return productId;
};

const parseDate = (
  value: unknown
) => {
  if (
    typeof value !== "string" &&
    !(value instanceof Date)
  ) {
    return null;
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return null;
  }

  return date;
};

// =====================================================
// GET ALL PROMOTIONS
// PUBLIC
// =====================================================

export const getPromotions =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const promotions =
        await prisma.promotion.findMany({
          include: {
            product: true,
          },

          orderBy: {
            createdAt: "desc",
          },
        });

      return res.status(200).json(
        promotions
      );
    } catch (error) {
      console.error(
        "Get promotions error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to get promotions",
      });
    }
  };

// =====================================================
// GET ACTIVE PROMOTIONS
// PUBLIC
// =====================================================

export const getActivePromotions =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const now = new Date();

      const promotions =
        await prisma.promotion.findMany({
          where: {
            isActive: true,

            startDate: {
              lte: now,
            },

            endDate: {
              gte: now,
            },
          },

          include: {
            product: true,
          },

          orderBy: {
            createdAt: "desc",
          },
        });

      return res
        .status(200)
        .json(promotions);
    } catch (error) {
      console.error(
        "Get active promotions error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to get active promotions",
      });
    }
  };

// =====================================================
// CREATE PROMOTION
// ADMIN ONLY
// =====================================================

export const createPromotion =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const {
        title,
        description,
        discount,
        image,
        productId,
        startDate,
        endDate,
        isActive,
      } = req.body;

      // ==========================================
      // TITLE
      // ==========================================

      if (
        typeof title !== "string" ||
        !title.trim()
      ) {
        return res.status(400).json({
          message:
            "Promotion title is required",
        });
      }

      const cleanTitle =
        title.trim();

      if (cleanTitle.length > 200) {
        return res.status(400).json({
          message:
            "Promotion title is too long",
        });
      }

      // ==========================================
      // DESCRIPTION
      // ==========================================

      let cleanDescription:
        | string
        | null = null;

      if (
        description !==
        undefined &&
        description !== null &&
        description !== ""
      ) {
        if (
          typeof description !==
          "string"
        ) {
          return res.status(400).json({
            message:
              "Description must be a string",
          });
        }

        cleanDescription =
          description.trim();

        if (
          cleanDescription.length >
          2000
        ) {
          return res.status(400).json({
            message:
              "Description is too long",
          });
        }
      }

      // ==========================================
      // DISCOUNT
      // ==========================================

      let cleanDiscount:
        | string
        | null = null;

      if (
        discount !== undefined &&
        discount !== null &&
        discount !== ""
      ) {
        if (
          typeof discount !==
          "string"
        ) {
          return res.status(400).json({
            message:
              "Discount must be a string",
          });
        }

        cleanDiscount =
          discount.trim();

        if (
          cleanDiscount.length > 100
        ) {
          return res.status(400).json({
            message:
              "Discount is too long",
          });
        }
      }

      // ==========================================
      // IMAGE
      // ==========================================

      let cleanImage:
        | string
        | null = null;

      if (
        image !== undefined &&
        image !== null &&
        image !== ""
      ) {
        if (
          typeof image !== "string"
        ) {
          return res.status(400).json({
            message:
              "Image must be a string",
          });
        }

        cleanImage =
          image.trim();

        if (
          cleanImage.length > 2000
        ) {
          return res.status(400).json({
            message:
              "Image URL is too long",
          });
        }
      }

      // ==========================================
      // DATES
      // ==========================================

      const start =
        parseDate(startDate);

      const end =
        parseDate(endDate);

      if (!start || !end) {
        return res.status(400).json({
          message:
            "Invalid start date or end date",
        });
      }

      if (end < start) {
        return res.status(400).json({
          message:
            "End date must be after start date",
        });
      }

      // ==========================================
      // IS ACTIVE
      // ==========================================

      const cleanIsActive =
        isActive === undefined
          ? true
          : isActive;

      if (
        typeof cleanIsActive !==
        "boolean"
      ) {
        return res.status(400).json({
          message:
            "isActive must be a boolean",
        });
      }

      // ==========================================
      // PRODUCT ID
      // ==========================================

      const cleanProductId =
        parseOptionalProductId(
          productId
        );

      if (
        productId !== undefined &&
        productId !== null &&
        productId !== "" &&
        !cleanProductId
      ) {
        return res.status(400).json({
          message:
            "Invalid product ID",
        });
      }

      // ==========================================
      // CHECK PRODUCT
      // ==========================================

      if (cleanProductId) {
        const product =
          await prisma.product.findUnique(
            {
              where: {
                id: cleanProductId,
              },
            }
          );

        if (!product) {
          return res.status(404).json({
            message:
              "Product not found",
          });
        }
      }

      // ==========================================
      // CREATE PROMOTION
      // ==========================================

      const promotion =
        await prisma.promotion.create({
          data: {
            title: cleanTitle,

            description:
              cleanDescription,

            discount:
              cleanDiscount,

            image:
              cleanImage,

            startDate: start,

            endDate: end,

            isActive:
              cleanIsActive,

            productId:
              cleanProductId,
          },

          include: {
            product: true,
          },
        });

      return res
        .status(201)
        .json({
          message:
            "Promotion created successfully",

          promotion,
        });
    } catch (error) {
      console.error(
        "Create promotion error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to create promotion",
      });
    }
  };

// =====================================================
// UPDATE PROMOTION
// ADMIN ONLY
// =====================================================

export const updatePromotion =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      // ==========================================
      // PROMOTION ID
      // ==========================================

      const id =
        parsePositiveInteger(
          req.params.id
        );

      if (!id) {
        return res.status(400).json({
          message:
            "Invalid promotion ID",
        });
      }

      // ==========================================
      // FIND PROMOTION
      // ==========================================

      const existingPromotion =
        await prisma.promotion.findUnique(
          {
            where: {
              id,
            },
          }
        );

      if (!existingPromotion) {
        return res.status(404).json({
          message:
            "Promotion not found",
        });
      }

      const {
        title,
        description,
        discount,
        image,
        productId,
        startDate,
        endDate,
        isActive,
      } = req.body;

      // ==========================================
      // TITLE
      // ==========================================

      let cleanTitle =
        existingPromotion.title;

      if (title !== undefined) {
        if (
          typeof title !== "string" ||
          !title.trim()
        ) {
          return res.status(400).json({
            message:
              "Promotion title cannot be empty",
          });
        }

        cleanTitle =
          title.trim();

        if (
          cleanTitle.length > 200
        ) {
          return res.status(400).json({
            message:
              "Promotion title is too long",
          });
        }
      }

      // ==========================================
      // DESCRIPTION
      // ==========================================

      let cleanDescription =
        existingPromotion.description;

      if (description !== undefined) {
        if (
          description === null ||
          description === ""
        ) {
          cleanDescription = null;
        } else {
          if (
            typeof description !==
            "string"
          ) {
            return res.status(400).json({
              message:
                "Description must be a string",
            });
          }

          cleanDescription =
            description.trim();

          if (
            cleanDescription.length >
            2000
          ) {
            return res.status(400).json({
              message:
                "Description is too long",
            });
          }
        }
      }

      // ==========================================
      // DISCOUNT
      // ==========================================

      let cleanDiscount =
        existingPromotion.discount;

      if (discount !== undefined) {
        if (
          discount === null ||
          discount === ""
        ) {
          cleanDiscount = null;
        } else {
          if (
            typeof discount !==
            "string"
          ) {
            return res.status(400).json({
              message:
                "Discount must be a string",
            });
          }

          cleanDiscount =
            discount.trim();

          if (
            cleanDiscount.length > 100
          ) {
            return res.status(400).json({
              message:
                "Discount is too long",
            });
          }
        }
      }

      // ==========================================
      // IMAGE
      // ==========================================

      let cleanImage =
        existingPromotion.image;

      if (image !== undefined) {
        if (
          image === null ||
          image === ""
        ) {
          cleanImage = null;
        } else {
          if (
            typeof image !== "string"
          ) {
            return res.status(400).json({
              message:
                "Image must be a string",
            });
          }

          cleanImage =
            image.trim();

          if (
            cleanImage.length > 2000
          ) {
            return res.status(400).json({
              message:
                "Image URL is too long",
            });
          }
        }
      }

      // ==========================================
      // DATES
      // ==========================================

      let start =
        existingPromotion.startDate;

      let end =
        existingPromotion.endDate;

      if (startDate !== undefined) {
        const parsedStart =
          parseDate(startDate);

        if (!parsedStart) {
          return res.status(400).json({
            message:
              "Invalid start date",
          });
        }

        start = parsedStart;
      }

      if (endDate !== undefined) {
        const parsedEnd =
          parseDate(endDate);

        if (!parsedEnd) {
          return res.status(400).json({
            message:
              "Invalid end date",
          });
        }

        end = parsedEnd;
      }

      if (end < start) {
        return res.status(400).json({
          message:
            "End date must be after start date",
        });
      }

      // ==========================================
      // IS ACTIVE
      // ==========================================

      let cleanIsActive =
        existingPromotion.isActive;

      if (isActive !== undefined) {
        if (
          typeof isActive !==
          "boolean"
        ) {
          return res.status(400).json({
            message:
              "isActive must be a boolean",
          });
        }

        cleanIsActive =
          isActive;
      }

      // ==========================================
      // PRODUCT ID
      // ==========================================

      let cleanProductId =
        existingPromotion.productId;

      if (productId !== undefined) {
        cleanProductId =
          parseOptionalProductId(
            productId
          );

        if (
          productId !== null &&
          productId !== "" &&
          !cleanProductId
        ) {
          return res.status(400).json({
            message:
              "Invalid product ID",
          });
        }
      }

      // ==========================================
      // CHECK PRODUCT
      // ==========================================

      if (cleanProductId) {
        const product =
          await prisma.product.findUnique(
            {
              where: {
                id: cleanProductId,
              },
            }
          );

        if (!product) {
          return res.status(404).json({
            message:
              "Product not found",
          });
        }
      }

      // ==========================================
      // UPDATE PROMOTION
      // ==========================================

      const promotion =
        await prisma.promotion.update({
          where: {
            id,
          },

          data: {
            title:
              cleanTitle,

            description:
              cleanDescription,

            discount:
              cleanDiscount,

            image:
              cleanImage,

            startDate:
              start,

            endDate:
              end,

            isActive:
              cleanIsActive,

            productId:
              cleanProductId,
          },

          include: {
            product: true,
          },
        });

      return res
        .status(200)
        .json({
          message:
            "Promotion updated successfully",

          promotion,
        });
    } catch (error) {
      console.error(
        "Update promotion error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to update promotion",
      });
    }
  };

// =====================================================
// DELETE PROMOTION
// ADMIN ONLY
// =====================================================

export const deletePromotion =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      // ==========================================
      // PROMOTION ID
      // ==========================================

      const id =
        parsePositiveInteger(
          req.params.id
        );

      if (!id) {
        return res.status(400).json({
          message:
            "Invalid promotion ID",
        });
      }

      // ==========================================
      // CHECK PROMOTION
      // ==========================================

      const existingPromotion =
        await prisma.promotion.findUnique(
          {
            where: {
              id,
            },
          }
        );

      if (!existingPromotion) {
        return res.status(404).json({
          message:
            "Promotion not found",
        });
      }

      // ==========================================
      // DELETE
      // ==========================================

      await prisma.promotion.delete({
        where: {
          id,
        },
      });

      return res
        .status(200)
        .json({
          message:
            "Promotion deleted successfully",
        });
    } catch (error) {
      console.error(
        "Delete promotion error:",
        error
      );

      return res.status(500).json({
        message:
          "Failed to delete promotion",
      });
    }
  };
