
import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma";

async function seedStaff() {
  try {
    const email = "rahim@gmail.com";
    const password = "123456";

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.upsert({
      where: { email },
      update: {
        password: hashedPassword,
        role: "STAFF",
        isActive: true,
      },
      create: {
        name: "CityCare Staff",
        email,
        password: hashedPassword,
        role: "STAFF",
        isActive: true,
      },
    });

    const user = await prisma.user.findUnique({
      where: { email },
    });

    const passwordMatches = user
      ? await bcrypt.compare(password, user.password)
      : false;

    console.log("STAFF VERIFICATION:", {
      found: !!user,
      role: user?.role,
      isActive: user?.isActive,
      passwordMatches,
    });
  } catch (error) {
    console.error("Staff creation failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

seedStaff();
