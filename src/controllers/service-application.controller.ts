import { RequestHandler } from "express";
import { randomUUID } from "crypto";
import prisma from "../lib/prisma";
import { createAuditLog } from "../services/audit.service";

const serviceFees: Record<string, number> = {
  RESIDENCY_CERTIFICATE: 200,
  TRADE_LICENSE: 1000,
  HOLDING_TAX_CERTIFICATE: 200,
};

export const createServiceApplication: RequestHandler = async (req, res, next) => {
  try {
    const { serviceType, applicantName, applicantPhone, applicantAddress, details } = req.body;
    const feeAmount = serviceFees[serviceType];

    if (!feeAmount) {
      res.status(400).json({
        success: false,
        message: "Unsupported municipal service type",
        errors: [{ field: "serviceType", message: "Choose a supported service type" }],
      });
      return;
    }

    const application = await prisma.serviceApplication.create({
      data: {
        applicationNo: `CCA-${Date.now()}-${randomUUID().slice(0, 6).toUpperCase()}`,
        serviceType,
        applicantName,
        applicantPhone,
        applicantAddress,
        details,
        feeAmount,
        citizenId: req.user!.userId,
      },
    });

    await createAuditLog({
      actorId: req.user!.userId,
      action: "SERVICE_APPLICATION_CREATED",
      entity: "ServiceApplication",
      entityId: application.id,
      newValue: { serviceType, feeAmount },
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: "Municipal service application submitted successfully",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyServiceApplications: RequestHandler = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    const [applications, total] = await Promise.all([
      prisma.serviceApplication.findMany({
        where: { citizenId: req.user!.userId, deletedAt: null },
        include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.serviceApplication.count({
        where: { citizenId: req.user!.userId, deletedAt: null },
      }),
    ]);

    res.status(200).json({
      success: true,
      message: "Your service applications retrieved successfully",
      data: applications,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllServiceApplications: RequestHandler = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const where = {
      deletedAt: null,
      ...(status ? { status: status as never } : {}),
      ...(search ? {
        OR: [
          { applicationNo: { contains: search, mode: "insensitive" as const } },
          { applicantName: { contains: search, mode: "insensitive" as const } },
          { applicantPhone: { contains: search, mode: "insensitive" as const } },
        ],
      } : {}),
    };

    const [applications, total] = await Promise.all([
      prisma.serviceApplication.findMany({
        where,
        include: {
          citizen: { select: { id: true, name: true, email: true } },
          payments: { orderBy: { createdAt: "desc" }, take: 1 },
        },
        orderBy: { createdAt: req.query.sort === "oldest" ? "asc" : "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.serviceApplication.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      message: "Service applications retrieved successfully",
      data: applications,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const updateServiceApplicationStatus: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;
    const existing = await prisma.serviceApplication.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) {
      res.status(404).json({ success: false, message: "Service application not found", errors: [] });
      return;
    }

    if (["APPROVED", "COMPLETED"].includes(status)) {
      const successfulPayment = await prisma.payment.findFirst({
        where: { applicationId: id, status: "PAID" },
        select: { id: true },
      });

      if (!successfulPayment) {
        res.status(400).json({
          success: false,
          message: "A verified payment is required before approval or completion",
          errors: [],
        });
        return;
      }
    }

    const updated = await prisma.serviceApplication.update({
      where: { id },
      data: { status },
    });

    await createAuditLog({
      actorId: req.user!.userId,
      action: "SERVICE_APPLICATION_STATUS_UPDATED",
      entity: "ServiceApplication",
      entityId: id,
      oldValue: { status: existing.status },
      newValue: { status },
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: "Service application status updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
