
import { RequestHandler } from "express";

type UserRole = "CITIZEN" | "STAFF" | "ADMIN";

const authorize = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
        errors: [],
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
        errors: [],
      });
      return;
    }

    next();
  };
};

export default authorize;
