
import { RequestHandler } from "express";
import prisma from "../lib/prisma";


export const createFeedback: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const complaintId = req.params.id as string;
    const { rating, comment } = req.body;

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

    if (complaint.status !== "RESOLVED") {
      res.status(400).json({
        success: false,
        message: "Feedback can only be given for resolved complaints",
        errors: [],
      });
      return;
    }


    const existingFeedback = await prisma.feedback.findUnique({
      where: {
        complaintId,
      },
    });

    if (existingFeedback) {
      res.status(400).json({
        success: false,
        message: "Feedback already submitted for this complaint",
        errors: [],
      });
      return;
    }

    const feedback = await prisma.feedback.create({
      data: {
        complaintId,
        citizenId: req.user!.userId,
        rating,
        comment,
      },
    });

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      data: feedback,
    });
  } catch (error) {
    next(error);
  }
};





export const getMyFeedback: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const feedback = await prisma.feedback.findMany({
      where: {
        citizenId: req.user!.userId,
      },
      include: {
        complaint: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Your feedback retrieved successfully",
      data: feedback,
    });
  } catch (error) {
    next(error);
  }
};





export const getAllFeedback: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const feedback = await prisma.feedback.findMany({
      include: {
        citizen: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        complaint: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      message: "All feedback retrieved successfully",
      data: feedback,
    });
  } catch (error) {
    next(error);
  }
};
