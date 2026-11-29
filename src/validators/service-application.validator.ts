import { z } from "zod";

export const createServiceApplicationSchema = z.object({
  serviceType: z.enum(["RESIDENCY_CERTIFICATE", "TRADE_LICENSE", "HOLDING_TAX_CERTIFICATE"]),
  applicantName: z.string().min(2).max(100),
  applicantPhone: z.string().min(8).max(20),
  applicantAddress: z.string().min(5).max(300),
  details: z.string().max(1000).optional(),
});

export const updateServiceApplicationStatusSchema = z.object({
  status: z.enum(["UNDER_REVIEW", "APPROVED", "REJECTED", "COMPLETED"]),
});
