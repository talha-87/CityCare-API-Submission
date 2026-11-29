import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import validate from "../middlewares/validate.middleware";
import {
  createServiceApplication,
  getMyServiceApplications,
  getAllServiceApplications,
  updateServiceApplicationStatus,
} from "../controllers/service-application.controller";
import {
  createServiceApplicationSchema,
  updateServiceApplicationStatusSchema,
} from "../validators/service-application.validator";

const router = Router();

router.post("/", authMiddleware, authorize("CITIZEN"), validate(createServiceApplicationSchema), createServiceApplication);
router.get("/my", authMiddleware, authorize("CITIZEN"), getMyServiceApplications);
router.get("/", authMiddleware, authorize("STAFF", "ADMIN"), getAllServiceApplications);
router.patch("/:id/status", authMiddleware, authorize("STAFF", "ADMIN"), validate(updateServiceApplicationStatusSchema), updateServiceApplicationStatus);

export default router;
