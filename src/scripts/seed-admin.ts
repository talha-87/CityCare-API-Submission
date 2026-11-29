
import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma";

async function seedAdmin() {
  try {
    const email = "admin@citycare.com";
    const password = "Admin@123456";

    const existingAdmin = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingAdmin) {
      console.log("Admin already exists!");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await prisma.user.create({
      data: {
        name: "CityCare Admin",
        email,
        password: hashedPassword,
        role: "ADMIN",
      },
    });

    console.log("Admin created successfully!");
    console.log("Admin Email:", admin.email);
  } catch (error) {
    console.error("Admin creation failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

seedAdmin();
