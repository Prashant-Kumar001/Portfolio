import type { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../config/cloudinary";
import { isCloudinaryConfigured } from "../config/env";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

function uploadBuffer(buffer: Buffer): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "portfolio", resource_type: "image" },
      (err, result) => (err || !result ? reject(err ?? new Error("Upload failed")) : resolve(result))
    );
    stream.end(buffer);
  });
}

export const uploadImage = asyncHandler(async (req, res) => {
  if (!isCloudinaryConfigured) {
    throw new ApiError(503, "Image uploads are not set up. Add the CLOUDINARY_* values to server/.env.");
  }
  if (!req.file) throw new ApiError(400, "No file received");

  const result = await uploadBuffer(req.file.buffer);
  res.status(201).json({
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
  });
});
