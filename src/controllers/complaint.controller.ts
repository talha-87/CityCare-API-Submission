
import { RequestHandler } from "express";
import prisma from "../lib/prisma";
import { createNotification } from "../services/notification.service";

export const createComplaint: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const { title, description, location, latitude, longitude, categoryId } =
      req.body;

    const category = await prisma.category.findUnique({
      where: {
        id: categoryId,
      },
    });

    if (!category || !category.isActive) {
      res.status(404).json({
        success: false,
        message: "Category not found or inactive",
        errors: [],
      });
      return;
    }

    const complaint = await prisma.complaint.create({
      data: {
        title,
        description,
        location,
        latitude,
        longitude,
        citizenId: req.user!.userId,
        categoryId,
      },
    });

const admins = await prisma.user.findMany({
  where: {
    role: "ADMIN",
    isActive: true,
  },
  select: {
    id: true,
  },
});


await Promise.all(
  admins.map((admin) =>
    createNotification(
      admin.id,
      "New Complaint Submitted",
      "A citizen has submitted a new complaint."
    )
  )
);

    res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};







export const getMyComplaints: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const where = {
      citizenId: req.user!.userId,
      deletedAt: null,
      ...(status ? { status: status as never } : {}),
      ...(search ? {
        OR: [
          { title: { contains: search, mode: "insensitive" as const } },
          { description: { contains: search, mode: "insensitive" as const } },
          { location: { contains: search, mode: "insensitive" as const } },
        ],
      } : {}),
    };
    const [complaints, total] = await Promise.all([
      prisma.complaint.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: req.query.sort === "oldest" ? "asc" : "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.complaint.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      message: "Your complaints retrieved successfully",
      data: complaints,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};


export const getComplaintById: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const id = req.params.id as string;

    const complaint = await prisma.complaint.findFirst({
      where: {
        id,
        ...(req.user!.role === "CITIZEN" ? { citizenId: req.user!.userId } : {}),
        deletedAt: null,
      },
      include: {
        citizen: { select: { id: true, name: true, email: true, phone: true } },
        attachments: true,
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
    });

    if (!complaint) {
      res.status(404).json({
        success: false,
        message: "Complaint not found",
        errors: [],
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Complaint retrieved successfully",
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};






export const updateComplaint: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const id = req.params.id as string;

    const {
      title,
      description,
      location,
      latitude,
      longitude,
      categoryId,
    } = req.body;

    const existingComplaint = await prisma.complaint.findFirst({
      where: {
        id,
        citizenId: req.user!.userId,
        deletedAt: null,
      },
    });

    if (!existingComplaint) {
      res.status(404).json({
        success: false,
        message: "Complaint not found",
        errors: [],
      });
      return;
    }

    if (
      ["IN_PROGRESS", "RESOLVED", "REJECTED", "CLOSED"].includes(
        existingComplaint.status
      )
    ) {
      res.status(400).json({
        success: false,
        message: "This complaint can no longer be updated",
        errors: [],
      });
      return;
    }

    if (categoryId !== undefined) {
      const category = await prisma.category.findUnique({
        where: {
          id: categoryId,
        },
      });

      if (!category || !category.isActive) {
        res.status(404).json({
          success: false,
          message: "Category not found or inactive",
          errors: [],
        });
        return;
      }
    }

    const updatedComplaint = await prisma.complaint.update({
      where: {
        id,
      },
      data: {
        title,
        description,
        location,
        latitude,
        longitude,
        categoryId,
      },
    });

    res.status(200).json({
      success: true,
      message: "Complaint updated successfully",
      data: updatedComplaint,
    });
  } catch (error) {
    next(error);
  }
};






export const deleteComplaint: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const id = req.params.id as string;

    const existingComplaint = await prisma.complaint.findFirst({
      where: {
        id,
        citizenId: req.user!.userId,
        deletedAt: null,
      },
    });

    if (!existingComplaint) {
      res.status(404).json({
        success: false,
        message: "Complaint not found",
        errors: [],
      });
      return;
    }

    if (existingComplaint.status !== "SUBMITTED") {
      res.status(400).json({
        success: false,
        message: "Only submitted complaints can be deleted",
        errors: [],
      });
      return;
    }

    const deletedComplaint = await prisma.complaint.update({
      where: {
        id,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    res.status(200).json({
      success: true,
      message: "Complaint deleted successfully",
      data: deletedComplaint,
    });
  } catch (error) {
    next(error);
  }
};


export const getAllComplaints: RequestHandler = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const priority = typeof req.query.priority === "string" ? req.query.priority : undefined;
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const where = {
      deletedAt: null,
      ...(status ? { status: status as never } : {}),
      ...(priority ? { priority: priority as never } : {}),
      ...(search ? {
        OR: [
          { title: { contains: search, mode: "insensitive" as const } },
          { location: { contains: search, mode: "insensitive" as const } },
        ],
      } : {}),
    };
    const [complaints, total] = await Promise.all([
      prisma.complaint.findMany({
        where,
        include: {
          category: { select: { id: true, name: true } },
          citizen: { select: { id: true, name: true, email: true } },
          assignments: { where: { isActive: true }, include: { staff: { select: { id: true, name: true } } } },
        },
        orderBy: { createdAt: req.query.sort === "oldest" ? "asc" : "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.complaint.count({ where }),
    ]);
    res.status(200).json({
      success: true,
      message: "Complaints retrieved successfully",
      data: complaints,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};
