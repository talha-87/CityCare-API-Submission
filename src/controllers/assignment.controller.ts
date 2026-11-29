
import { RequestHandler } from "express";
import prisma from "../lib/prisma";
import { createNotification } from "../services/notification.service";
import { createAuditLog } from "../services/audit.service";


export const createAssignment: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const complaintId = req.params.id as string;
    const { staffId } = req.body;

    const complaint = await prisma.complaint.findFirst({
      where: {
        id: complaintId,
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

    if (
      ["RESOLVED", "REJECTED", "CLOSED"].includes(complaint.status)
    ) {
      res.status(400).json({
        success: false,
        message: "This complaint cannot be assigned",
        errors: [],
      });
      return;
    }

    const staff = await prisma.user.findUnique({
      where: {
        id: staffId,
      },
    });

    if (!staff || staff.role !== "STAFF" || !staff.isActive) {
      res.status(404).json({
        success: false,
        message: "Active staff member not found",
        errors: [],
      });
      return;
    }

    const previousAssignment = await prisma.assignment.findFirst({
      where: {
        complaintId,
        isActive: true,
      },
    });

    const assignment = await prisma.$transaction(async (tx) => {
      await tx.assignment.updateMany({
        where: {
          complaintId,
          isActive: true,
        },
        data: {
          isActive: false,
          unassignedAt: new Date(),
        },
      });

      const newAssignment = await tx.assignment.create({
        data: {
          complaintId,
          staffId,
          assignedById: req.user!.userId,
        },
        include: {
          staff: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      await tx.complaint.update({
        where: {
          id: complaintId,
        },
        data: {
          status: "ASSIGNED",
        },
      });

      return newAssignment;
    });

    await createNotification(
  staffId,
  "New Complaint Assigned",
  "A new complaint has been assigned to you. Please check your assignments."
);

    await createAuditLog({
      actorId: req.user!.userId,
      action: previousAssignment ? "COMPLAINT_REASSIGNED" : "COMPLAINT_ASSIGNED",
      entity: "Complaint",
      entityId: complaintId,
      oldValue: previousAssignment ? { staffId: previousAssignment.staffId } : null,
      newValue: { staffId },
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: previousAssignment
        ? "Complaint reassigned successfully"
        : "Complaint assigned successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};







export const getMyAssignedComplaints: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const assignments = await prisma.assignment.findMany({
      where: {
        staffId: req.user!.userId,
        isActive: true,
        complaint: {
          deletedAt: null,
        },
      },
      include: {
        complaint: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                department: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        assignedAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Assigned complaints retrieved successfully",
      data: assignments,
    });
  } catch (error) {
    next(error);
  }
};






export const updateAssignmentStatus: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const complaintId = req.params.id as string;
    const { status } = req.body;

    const assignment = await prisma.assignment.findFirst({
      where: {
        complaintId,
        staffId: req.user!.userId,
        isActive: true,
        complaint: {
          deletedAt: null,
        },
      },
      include: {
        complaint: true,
      },
    });

    if (!assignment) {
      res.status(404).json({
        success: false,
        message: "Assigned complaint not found",
        errors: [],
      });
      return;
    }

    const currentStatus = assignment.complaint.status;

    if (
      (status === "IN_PROGRESS" && currentStatus !== "ASSIGNED") ||
      (status === "RESOLVED" && currentStatus !== "IN_PROGRESS")
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid complaint status transition",
        errors: [],
      });
      return;
    }





    const updatedComplaint = await prisma.$transaction(async (tx) => {
      const updated = await tx.complaint.update({
        where: {
          id: complaintId,
        },
        data: {
          status,
        },
      });

      await tx.complaintUpdate.create({
        data: {
          complaintId,
          updatedById: req.user!.userId,
          previousStatus: currentStatus,
          newStatus: status,
        },
      });

      return updated;
    });

    await createAuditLog({
      actorId: req.user!.userId,
      action: "COMPLAINT_STATUS_UPDATED",
      entity: "Complaint",
      entityId: complaintId,
      oldValue: { status: currentStatus },
      newValue: { status },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: "Complaint status updated successfully",
      data: updatedComplaint,
    });
  } catch (error) {
    next(error);
  }
};





export const getComplaintHistory: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const complaintId = req.params.id as string;

    const complaint = await prisma.complaint.findFirst({
      where: {
        id: complaintId,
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

    if (
      req.user!.role === "CITIZEN" &&
      complaint.citizenId !== req.user!.userId
    ) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to view this history",
        errors: [],
      });
      return;
    }

    if (req.user!.role === "STAFF") {
      const assignment = await prisma.assignment.findFirst({
        where: {
          complaintId,
          staffId: req.user!.userId,
          isActive: true,
        },
      });

      if (!assignment) {
        res.status(403).json({
          success: false,
          message: "You do not have permission to view this history",
          errors: [],
        });
        return;
      }
    }

    const history = await prisma.complaintUpdate.findMany({
      where: {
        complaintId,
      },
      include: {
        updatedBy: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Complaint history retrieved successfully",
      data: history,
    });
  } catch (error) {
    next(error);
  }
};




export const getAllAssignments: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const assignments = await prisma.assignment.findMany({
      include: {
        complaint: {
          select: {
            id: true,
            title: true,
            status: true,
            location: true,
          },
        },
        staff: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        assignedAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Assignments retrieved successfully",
      data: assignments,
    });
  } catch (error) {
    next(error);
  }
};
