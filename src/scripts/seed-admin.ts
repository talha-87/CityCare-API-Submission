
import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma";

async function seedAdmin() {
  try {
    const email = "admin@citycare.com";
    const password = "Admin@123456";

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.upsert({
      where: { email },
      update: {
        password: hashedPassword,
        role: "ADMIN",
        isActive: true,
      },
      create: {
        name: "CityCare Admin",
        email,
        password: hashedPassword,
        role: "ADMIN",
        isActive: true,
      },
    });

    const user = await prisma.user.findUnique({
      where: { email },
    });

    const passwordMatches = user
      ? await bcrypt.compare(password, user.password)
      : false;

    console.log("ADMIN VERIFICATION:", {
      found: !!user,
      role: user?.role,
      isActive: user?.isActive,
      passwordMatches,
    });
  } catch (error) {
    console.error("Admin creation failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

seedAdmin();
