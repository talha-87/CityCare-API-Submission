import express from "express";
import cors from "cors";
import helmet from "helmet";
import "dotenv/config";
import prisma from "./lib/prisma";
import notFound from "./middlewares/notFound.middleware";
import errorHandler from "./middlewares/error.middlewares";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import departmentRoutes from "./routes/department.routes";
import categoryRoutes from "./routes/category.routes";
import complaintRoutes from "./routes/complaint.routes";
import assignmentRoutes from "./routes/assignment.routes";
import feedbackRoutes from "./routes/feedback.routes";
import attachmentRoutes from "./routes/attachment.routes";
import notificationRoutes from "./routes/notification.routes";
import serviceApplicationRoutes from "./routes/service-application.routes";
import paymentRoutes from "./routes/payment.routes";
import auditRoutes from "./routes/audit.routes";

const app = express();
app.set("trust proxy", 1);
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim());

app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CityCare API is running!",
    data: { version: "v1" },
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/complaints", attachmentRoutes);
app.use("/api/v1/feedback", feedbackRoutes);
app.use("/api/v1/assignments", assignmentRoutes);
app.use("/api/v1/complaints", complaintRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/departments", departmentRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/service-applications", serviceApplicationRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/admin/audit-logs", auditRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await prisma.$connect();
    console.log("Database connected successfully!");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
