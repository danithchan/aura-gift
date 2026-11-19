import { Request, Response } from "express";
import prisma from "../lib/prisma";
import cloudinary from "../lib/cloudinary";
import streamifier from "streamifier";

// ==========================================
// ALLOWED HERO KEYS
// ==========================================

const allowedKeys = [
  "birthday",
  "anniversary",
  "personalized",
  "promotion",
] as const;

type HeroKey = (typeof allowedKeys)[number];

// ==========================================
// GET HERO IMAGES
// Public
// ==========================================

export const getHeroImages = async (
  req: Request,
  res: Response
) => {
  try {
    const heroImages = await prisma.heroImage.findMany({
      orderBy: {
        createdAt: "asc",
      },
    });

    return res.json(heroImages);
  } catch (error) {
    console.error(
      "Get hero images error:",
      error
    );

    return res.status(500).json({
      message: "Failed to get hero images",
    });
  }
};

// ==========================================
// UPLOAD / UPDATE HERO IMAGE
// Admin only
// ==========================================

export const uploadHeroImage = async (
  req: Request,
  res: Response
) => {
  try {
    const key = req.params.key;

    if (
      typeof key !== "string" ||
      !allowedKeys.includes(key as HeroKey)
    ) {
      return res.status(400).json({
        message:
          "Invalid hero key. Use birthday, anniversary, personalized, or promotion.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please select an image",
      });
    }

    const existingHero =
      await prisma.heroImage.findUnique({
        where: {
          key,
        },
      });

    const uploadStream =
      cloudinary.uploader.upload_stream(
        {
          folder: "chiro/heroes",
          resource_type: "image",
        },
        async (error, result) => {
          if (error) {
            console.error(
              "Cloudinary hero upload error:",
              error
            );

            return res.status(500).json({
              message:
                "Failed to upload hero image",
            });
          }

          if (!result?.secure_url) {
            return res.status(500).json({
              message:
                "Cloudinary did not return an image URL",
            });
          }

          try {
            const heroImage =
              await prisma.heroImage.upsert({
                where: {
                  key,
                },
                update: {
                  image: result.secure_url,
                  publicId:
                    result.public_id ?? null,
                },
                create: {
                  key,
                  image: result.secure_url,
                  publicId:
                    result.public_id ?? null,
                },
              });

            // ====================================
            // DELETE OLD CLOUDINARY IMAGE
            // ====================================

            if (
              existingHero?.publicId &&
              existingHero.publicId !==
                result.public_id
            ) {
              try {
                await cloudinary.uploader.destroy(
                  existingHero.publicId,
                  {
                    resource_type: "image",
                  }
                );
              } catch (deleteError) {
                console.error(
                  "Failed to delete old hero image:",
                  deleteError
                );
              }
            }

            return res.status(200).json({
              message:
                "Hero image uploaded successfully",
              heroImage,
            });
          } catch (dbError) {
            console.error(
              "Save hero image error:",
              dbError
            );

            return res.status(500).json({
              message:
                "Image uploaded but failed to save it",
            });
          }
        }
      );

    streamifier
      .createReadStream(req.file.buffer)
      .pipe(uploadStream);
  } catch (error) {
    console.error(
      "Upload hero image error:",
      error
    );

    return res.status(500).json({
      message: "Failed to upload hero image",
    });
  }
};

// ==========================================
// DELETE HERO IMAGE
// Admin only
// ==========================================

export const deleteHeroImage = async (
  req: Request,
  res: Response
) => {
  try {
    const key = req.params.key;

    if (
      typeof key !== "string" ||
      !allowedKeys.includes(key as HeroKey)
    ) {
      return res.status(400).json({
        message: "Invalid hero key",
      });
    }

    const heroImage =
      await prisma.heroImage.findUnique({
        where: {
          key,
        },
      });

    if (!heroImage) {
      return res.status(404).json({
        message: "Hero image not found",
      });
    }

    // ====================================
    // DELETE FROM CLOUDINARY
    // ====================================

    if (heroImage.publicId) {
      try {
        await cloudinary.uploader.destroy(
          heroImage.publicId,
          {
            resource_type: "image",
          }
        );
      } catch (cloudinaryError) {
        console.error(
          "Cloudinary delete error:",
          cloudinaryError
        );
      }
    }

    // ====================================
    // DELETE FROM DATABASE
    // ====================================

    await prisma.heroImage.delete({
      where: {
        key,
      },
    });

    return res.json({
      message:
        "Hero image deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete hero image error:",
      error
    );

    return res.status(500).json({
      message: "Failed to delete hero image",
    });
  }
};
