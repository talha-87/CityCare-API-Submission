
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
      },
      create: {
        name: "CityCare Staff",
        email,
        password: hashedPassword,
        role: "STAFF",
      },
    });

    console.log("Staff created/updated successfully!");
  } catch (error) {
    console.error("Staff creation failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

seedStaff();
