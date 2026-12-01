import { RequestHandler } from "express";
import { randomUUID } from "crypto";
import prisma from "../lib/prisma";
import { createAuditLog } from "../services/audit.service";
import { initiateSslcommerzSession, validateSslcommerzPayment } from "../services/sslcommerz.service";

const frontendUrl = () => (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");

const finalizePayment = async (payload: Record<string, unknown>, ipAddress?: string) => {
  const tranId = String(payload.tran_id || "");
  const payment = await prisma.payment.findUnique({ where: { tranId } });

  if (!payment) {
    throw new Error("Payment transaction not found");
  }

  if (payment.status === "PAID" || payment.status === "RISK_REVIEW") {
    return payment;
  }

  const gatewayStatus = String(payload.status || "").toUpperCase();
  if (gatewayStatus === "FAILED" || gatewayStatus === "CANCELLED") {
    const status = gatewayStatus === "FAILED" ? "FAILED" : "CANCELLED";
    return prisma.payment.update({
      where: { id: payment.id },
      data: { status, gatewayResponse: payload as never },
    });
  }

  const valId = String(payload.val_id || "");
  if (!valId) {
    throw new Error("SSLCommerz validation ID is missing");
  }

  const verified = await validateSslcommerzPayment(valId);
  const amountMatches = Number(verified.amount).toFixed(2) === payment.amount.toFixed(2);
  const valid =
    ["VALID", "VALIDATED"].includes(String(verified.status)) &&
    verified.tran_id === payment.tranId &&
    String(verified.currency || verified.currency_type || "").toUpperCase() === "BDT" &&
    amountMatches;

  if (!valid) {
    throw new Error("SSLCommerz transaction verification failed");
  }

  const riskLevel = Number(verified.risk_level || 0);
  const status = riskLevel === 1 ? "RISK_REVIEW" : "PAID";
  const updated = await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status,
      valId,
      bankTranId: String(verified.bank_tran_id || ""),
      cardType: String(verified.card_type || ""),
      riskLevel,
      paidAt: status === "PAID" ? new Date() : null,
      gatewayResponse: verified as never,
    },
  });

  await createAuditLog({
    actorId: payment.userId,
    action: status === "PAID" ? "PAYMENT_VERIFIED" : "PAYMENT_FLAGGED_FOR_RISK_REVIEW",
    entity: "Payment",
    entityId: payment.id,
    oldValue: { status: payment.status },
    newValue: { status, tranId: payment.tranId, amount: payment.amount.toFixed(2) },
    ipAddress,
  });

  return updated;
};

export const initiatePayment: RequestHandler = async (req, res, next) => {
  try {
    const applicationId = req.params.applicationId as string;
    const application = await prisma.serviceApplication.findFirst({
      where: {
        id: applicationId,
        citizenId: req.user!.userId,
        deletedAt: null,
      },
    });

    if (!application) {
      res.status(404).json({ success: false, message: "Service application not found", errors: [] });
      return;
    }

    const existingPaid = await prisma.payment.findFirst({
      where: { applicationId, status: { in: ["PAID", "RISK_REVIEW"] } },
    });

    if (existingPaid) {
      res.status(409).json({ success: false, message: "Payment has already been completed or is under review", errors: [] });
      return;
    }

    const pending = await prisma.payment.findFirst({
      where: { applicationId, userId: req.user!.userId, status: "PENDING", gatewayPageUrl: { not: null } },
      orderBy: { createdAt: "desc" },
    });

    if (pending?.gatewayPageUrl) {
      res.status(200).json({
        success: true,
        message: "Existing payment session retrieved",
        data: { paymentId: pending.id, tranId: pending.tranId, amount: pending.amount.toFixed(2), currency: pending.currency, gatewayPageUrl: pending.gatewayPageUrl },
      });
      return;
    }

    const payment = await prisma.payment.create({
      data: {
        applicationId,
        userId: req.user!.userId,
        tranId: `CITYCARE-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`,
        amount: application.feeAmount,
        currency: "BDT",
      },
    });

    try {
      const session = await initiateSslcommerzSession(payment.id);
      const updated = await prisma.payment.findUniqueOrThrow({ where: { id: payment.id } });
      res.status(201).json({
        success: true,
        message: "Payment session created successfully",
        data: {
          paymentId: updated.id,
          tranId: updated.tranId,
          amount: updated.amount.toFixed(2),
          currency: updated.currency,
          gatewayPageUrl: session.GatewayPageURL,
        },
      });
    } catch (error) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED" },
      });
      throw error;
    }
  } catch (error) {
    next(error);
  }
};

export const sslcommerzSuccess: RequestHandler = async (req, res, next) => {
  try {
    const payment = await finalizePayment(req.body as Record<string, unknown>, req.ip);
    res.redirect(303, `${frontendUrl()}/payment/success?tranId=${encodeURIComponent(payment.tranId)}&status=${payment.status}`);
  } catch (error) {
    res.redirect(303, `${frontendUrl()}/payment/cancel?status=failed`);
  }
};

export const sslcommerzIpn: RequestHandler = async (req, res, next) => {
  try {
    const payment = await finalizePayment(req.body as Record<string, unknown>, req.ip);
    res.status(200).json({
      success: true,
      message: "Payment notification processed",
      data: { paymentId: payment.id, status: payment.status },
    });
  } catch (error) {
    next(error);
  }
};

export const sslcommerzFail: RequestHandler = async (req, res, next) => {
  try {
    const tranId = String(req.body.tran_id || "");
    const payment = await prisma.payment.findUnique({ where: { tranId } });

    if (payment && payment.status === "PENDING") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", gatewayResponse: req.body as never },
      });
      await createAuditLog({
        actorId: payment.userId,
        action: "PAYMENT_FAILED",
        entity: "Payment",
        entityId: payment.id,
        oldValue: { status: payment.status },
        newValue: { status: "FAILED" },
        ipAddress: req.ip,
      });
    }

    res.redirect(303, `${frontendUrl()}/payment/cancel?status=failed&tranId=${encodeURIComponent(tranId)}`);
  } catch (error) {
    next(error);
  }
};

export const sslcommerzCancel: RequestHandler = async (req, res, next) => {
  try {
    const tranId = String(req.body.tran_id || "");
    const payment = await prisma.payment.findUnique({ where: { tranId } });

    if (payment && payment.status === "PENDING") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "CANCELLED", gatewayResponse: req.body as never },
      });
      await createAuditLog({
        actorId: payment.userId,
        action: "PAYMENT_CANCELLED",
        entity: "Payment",
        entityId: payment.id,
        oldValue: { status: payment.status },
        newValue: { status: "CANCELLED" },
        ipAddress: req.ip,
      });
    }

    res.redirect(303, `${frontendUrl()}/payment/cancel?status=cancelled&tranId=${encodeURIComponent(tranId)}`);
  } catch (error) {
    next(error);
  }
};

export const getMyPayments: RequestHandler = async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { userId: req.user!.userId },
      include: {
        application: {
          select: { id: true, applicationNo: true, serviceType: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ success: true, message: "Your payments retrieved successfully", data: payments });
  } catch (error) {
    next(error);
  }
};

export const getPaymentById: RequestHandler = async (req, res, next) => {
  try {
    const payment = await prisma.payment.findFirst({
      where: {
        id: req.params.id as string,
        ...(req.user!.role === "ADMIN" ? {} : { userId: req.user!.userId }),
      },
      include: {
        application: { select: { id: true, applicationNo: true, serviceType: true, status: true } },
      },
    });

    if (!payment) {
      res.status(404).json({ success: false, message: "Payment not found", errors: [] });
      return;
    }

    res.status(200).json({ success: true, message: "Payment retrieved successfully", data: payment });
  } catch (error) {
    next(error);
  }
};

export const getAllPayments: RequestHandler = async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        application: { select: { id: true, applicationNo: true, serviceType: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ success: true, message: "Payments retrieved successfully", data: payments });
  } catch (error) {
    next(error);
  }
};
