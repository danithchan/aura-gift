import { Request, Response } from "express";
import cloudinary from "../lib/cloudinary";
import streamifier from "streamifier";

export const uploadImage = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select an image",
      });
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "chiro/promotions",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);

          return res.status(500).json({
            message: "Failed to upload image",
          });
        }

        return res.status(200).json({
          message: "Image uploaded successfully",
          imageUrl: result?.secure_url,
          publicId: result?.public_id,
        });
      }
    );

    streamifier
      .createReadStream(req.file.buffer)
      .pipe(uploadStream);
  } catch (error) {
    console.error("Upload image error:", error);

    return res.status(500).json({
      message: "Failed to upload image",
    });
  }
};