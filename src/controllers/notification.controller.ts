
import { RequestHandler } from "express";
import prisma from "../lib/prisma";


export const getMyNotifications: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const userId = req.user!.userId;

    const notifications = await prisma.notification.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully",
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
};


export const markNotificationAsRead: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const notificationId = req.params.id as string;
    const userId = req.user!.userId;

    const result = await prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    if (result.count === 0) {
      res.status(404).json({
        success: false,
        message: "Notification not found or already read",
        errors: [],
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read",
    });
  } catch (error) {
    next(error);
  }
};


export const markAllNotificationsAsRead: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const userId = req.user!.userId;

    await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    next(error);
  }
};
