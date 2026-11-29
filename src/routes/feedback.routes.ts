
import { Router } from "express";

import authMiddleware from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import validate from "../middlewares/validate.middleware";
import {createFeedback, getMyFeedback, getAllFeedback} from "../controllers/feedback.controller";
import { createFeedbackSchema } from "../validators/feedback.validator";

const router = Router();


router.post(
  "/:id",
  authMiddleware,
  authorize("CITIZEN"),
  validate(createFeedbackSchema),
  createFeedback
);


router.get(
  "/my-feedback",
  authMiddleware,
  authorize("CITIZEN"),
  getMyFeedback
);


router.get(
  "/",
  authMiddleware,
  authorize("ADMIN"),
  getAllFeedback
);

export default router;
