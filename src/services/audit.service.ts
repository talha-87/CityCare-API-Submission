import prisma from "../lib/prisma";

type AuditInput = {
  actorId?: string;
  action: string;
  entity: string;
  entityId: string;
  oldValue?: unknown;
  newValue?: unknown;
  ipAddress?: string;
};

export const createAuditLog = async (input: AuditInput) => {
  return prisma.auditLog.create({
    data: {
      actorId: input.actorId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      oldValue: input.oldValue as never,
      newValue: input.newValue as never,
      ipAddress: input.ipAddress,
    },
  });
};
