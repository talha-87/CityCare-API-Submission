
import { RequestHandler } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import prisma from "../lib/prisma";

const authMiddleware: RequestHandler = async(req, res, next) => {
  try {
   
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please provide a token.",
        errors: [],
      });
      return;
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid authorization token",
        errors: [],
      });
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not defined");
    }

    const decoded = jwt.verify(token, jwtSecret) as JwtPayload & {
      userId: string;
      role: "CITIZEN" | "STAFF" | "ADMIN";
    };


const user = await prisma.user.findUnique({
  where: {
    id: decoded.userId,
  },
  select: {
    id: true,
    role: true,
    isActive: true,
  },
});

if (!user || !user.isActive) {
  res.status(403).json({
    success: false,
    message: "Your account is inactive or no longer exists",
        errors: [],
  });
  return;
}

req.user = {
  userId: user.id,
  role: user.role,
};

next();

  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
        errors: [],
    });
  }
};

export default authMiddleware;
