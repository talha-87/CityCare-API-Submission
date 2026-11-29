
import { Router } from "express";

import authMiddleware from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import validate from "../middlewares/validate.middleware";

import { createDepartment, getAllDepartments,getDepartmentById, updateDepartment, updateDepartmentStatus } from "../controllers/department.controller";
import { createDepartmentSchema } from "../validators/department.validator";
import { updateDepartmentSchema } from "../validators/department.validator";
import { updateDepartmentStatusSchema} from "../validators/department.validator";

const router = Router();

router.get("/", getAllDepartments);
router.get("/:id", getDepartmentById);


router.post(
  "/",
  authMiddleware,
  authorize("ADMIN"),
  validate(createDepartmentSchema),
  createDepartment
);


router.patch(
  "/:id",
  authMiddleware,
  authorize("ADMIN"),
  validate(updateDepartmentSchema),
  updateDepartment
);



router.patch(
  "/:id/status",
  authMiddleware,
  authorize("ADMIN"),
  validate(updateDepartmentStatusSchema),
  updateDepartmentStatus
);



export default router;
