import { Request, Response } from "express";
import prisma from "../lib/prisma";
import cloudinary from "../lib/cloudinary";
import streamifier from "streamifier";

const POSTER_ID = 1; // only one poster row

const uploadToCloudinary = (buffer: Buffer) =>
  new Promise<{ secure_url: string; public_id: string }>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "chiro/posters", resource_type: "image" },
        (error, result) => {
          if (error || !result?.secure_url) {
            return reject(error ?? new Error("No image URL returned"));
          }
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );
      streamifier.createReadStream(buffer).pipe(stream);
    }
  );

// ==========================================
// GET POSTER (public)
// ==========================================
export const getPoster = async (_req: Request, res: Response) => {
  try {
    const poster = await prisma.poster.findUnique({
      where: { id: POSTER_ID },
      select: { imageUrl: true, isActive: true },
    });

    return res.json(poster);
  } catch (error) {
    console.error("Get poster error:", error);
    return res.status(500).json({ message: "Failed to get poster" });
  }
};

// ==========================================
// UPDATE POSTER (admin only)
// ==========================================
export const updatePoster = async (req: Request, res: Response) => {
  try {
    const existing = await prisma.poster.findUnique({
      where: { id: POSTER_ID },
    });

    if (!req.file && !existing) {
      return res.status(400).json({ message: "Please select an image" });
    }

    const isActive = req.body.isActive !== "false";

    let imageUrl = existing?.imageUrl;
    let publicId = existing?.publicId ?? null;

    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file.buffer);
      imageUrl = uploaded.secure_url;
      publicId = uploaded.public_id;
    }

    const poster = await prisma.poster.upsert({
      where: { id: POSTER_ID },
      update: { imageUrl: imageUrl!, publicId, isActive },
      create: { id: POSTER_ID, imageUrl: imageUrl!, publicId, isActive },
      select: { imageUrl: true, isActive: true },
    });

    // Delete the old Cloudinary image after the new one is saved
    if (req.file && existing?.publicId && existing.publicId !== publicId) {
      try {
        await cloudinary.uploader.destroy(existing.publicId, {
          resource_type: "image",
        });
      } catch (deleteError) {
        console.error("Failed to delete old poster:", deleteError);
      }
    }

    return res.json(poster);
  } catch (error) {
    console.error("Update poster error:", error);
    return res.status(500).json({ message: "Failed to save poster" });
  }
};