
import cloudinary from "../config/cloudinary";
import { UploadApiResponse } from "cloudinary";



export const uploadImage = (fileBuffer: Buffer): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "citycare/complaints",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result) {
          reject(new Error("Image upload failed"));
          return;
        }

        resolve(result);
      }
    );

    uploadStream.end(fileBuffer);
  });
};



export const deleteImage = async (publicId: string): Promise<void> => {
  await cloudinary.uploader.destroy(publicId);
};
