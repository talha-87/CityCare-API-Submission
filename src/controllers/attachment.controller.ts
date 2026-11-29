
import { RequestHandler } from "express";
import prisma from "../lib/prisma";
import { uploadImage } from "../services/upload.service";

export const uploadComplaintAttachments: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    
    const complaintId = req.params.id as string;

    
    const files = req.files as Express.Multer.File[];

    
    if (!files || files.length === 0) {
      res.status(400).json({
        success: false,
        message: "Please upload at least one image",
        errors: [],
      });
      return;
    }

    
    const complaint = await prisma.complaint.findFirst({
      where: {
        id: complaintId,
        citizenId: req.user!.userId,
        deletedAt: null,
      },
    });

    if (!complaint) {
      res.status(404).json({
        success: false,
        message: "Complaint not found",
        errors: [],
      });
      return;
    }

    
    const attachments = await Promise.all(
      files.map(async (file) => {
        const result = await uploadImage(file.buffer);

        return prisma.complaintAttachment.create({
          data: {
            complaintId,
            url: result.secure_url,
            publicId: result.public_id,
            fileName: file.originalname,
          },
        });
      })
    );

    res.status(201).json({
      success: true,
      message: "Complaint images uploaded successfully",
      data: attachments,
    });
  } catch (error) {
    next(error);
  }
};
