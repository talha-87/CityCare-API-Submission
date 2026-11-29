
import { Router } from "express";

import authMiddleware from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import validate from "../middlewares/validate.middleware";

import { createComplaint, getMyComplaints, getComplaintById, updateComplaint, deleteComplaint } from "../controllers/complaint.controller";

import { createComplaintSchema, updateComplaintSchema } from "../validators/complaint.validator";

const router = Router();

router.post(
  "/",
  authMiddleware,
  authorize("CITIZEN"),
  validate(createComplaintSchema),
  createComplaint
);


router.get(
  "/my-complaints",
  authMiddleware,
  authorize("CITIZEN"),
  getMyComplaints
);


router.get(
  "/:id",
  authMiddleware,
  authorize("CITIZEN"),
  getComplaintById
);



router.patch(
  "/:id",
  authMiddleware,
  authorize("CITIZEN"),
  validate(updateComplaintSchema),
  updateComplaint
);



router.delete(
  "/:id",
  authMiddleware,
  authorize("CITIZEN"),
  deleteComplaint
);



export default router;
