
import { Router } from "express";

import authMiddleware from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import validate from "../middlewares/validate.middleware";

import { createAssignment, getMyAssignedComplaints, updateAssignmentStatus, getComplaintHistory, getAllAssignments } from "../controllers/assignment.controller";

import { createAssignmentSchema, updateAssignmentStatusSchema } from "../validators/assignment.validator";

const router = Router();

router.post(
  "/:id/assign",
  authMiddleware,
  authorize("ADMIN"),
  validate(createAssignmentSchema),
  createAssignment
);


router.get(
  "/my-assignments",
  authMiddleware,
  authorize("STAFF"),
  getMyAssignedComplaints
);



router.patch(
  "/:id/status",
  authMiddleware,
  authorize("STAFF"),
  validate(updateAssignmentStatusSchema),
  updateAssignmentStatus
);



router.get(
  "/:id/history",
  authMiddleware,
  authorize("CITIZEN", "STAFF", "ADMIN"),
  getComplaintHistory
);



router.get(
  "/",
  authMiddleware,
  authorize("ADMIN"),
  getAllAssignments
);

 

export default router;
