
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
      },
      create: {
        name: "CityCare Admin",
        email,
        password: hashedPassword,
        role: "ADMIN",
      },
    });

    console.log("Admin created/updated successfully!");
  } catch (error) {
    console.error("Admin creation failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

seedAdmin();
