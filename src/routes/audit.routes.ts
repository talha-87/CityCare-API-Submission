import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import { getAuditLogs } from "../controllers/audit.controller";

const router = Router();

router.get("/", authMiddleware, authorize("ADMIN"), getAuditLogs);

export default router;
