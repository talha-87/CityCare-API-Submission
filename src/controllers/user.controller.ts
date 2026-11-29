
import { RequestHandler } from "express";
import prisma from "../lib/prisma";
import { createAuditLog } from "../services/audit.service";

export const getAllUsers: RequestHandler = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: users,
    });
  } catch (error) {
    next(error);
  }
};




export const updateUserRole: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params.id as string;
    const { role } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      res.status(404).json({
        success: false,
        message: "User not found",
        errors: [],
      });
      return;
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    await createAuditLog({
      actorId: req.user!.userId,
      action: "USER_ROLE_UPDATED",
      entity: "User",
      entityId: id,
      oldValue: { role: existingUser.role },
      newValue: { role },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};


export const updateUserStatus: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params.id as string;
    const { isActive } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      res.status(404).json({
        success: false,
        message: "User not found",
        errors: [],
      });
      return;
    }
    
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { isActive },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    await createAuditLog({
      actorId: req.user!.userId,
      action: "USER_STATUS_UPDATED",
      entity: "User",
      entityId: id,
      oldValue: { isActive: existingUser.isActive },
      newValue: { isActive },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: "User status updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

