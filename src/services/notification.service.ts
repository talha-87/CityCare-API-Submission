import prisma from "../lib/prisma";

export const createNotification = async (
  userId: string,
  title: string,
  message: string
) => {
  return await prisma.notification.create({
    data: {
      userId,
      title,
      message,
    },
  });
};
