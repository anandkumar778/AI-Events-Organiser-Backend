import { v2 as cloudinary }
from "cloudinary";

cloudinary.config({
  cloud_name:
    process.env.CLOUDINARY_CLOUD_NAME,

  api_key:
    process.env.CLOUDINARY_API_KEY,

  api_secret:
    process.env.CLOUDINARY_API_SECRET,
});

export const uploadImage =
  async (filePath) => {
    try {
      const result =
        await cloudinary.uploader.upload(
          filePath,
          {
            folder:
              "ai-events-organiser",
          }
        );

      return result;
    } catch (error) {
      throw new Error(
        `Upload Failed: ${error.message}`
      );
    }
  };

export const deleteImage =
  async (publicId) => {
    try {
      return cloudinary.uploader.destroy(
        publicId
      );
    } catch (error) {
      throw new Error(
        `Delete Failed: ${error.message}`
      );
    }
  };