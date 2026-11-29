import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import { getAllUsers,updateUserRole, updateUserStatus } from "../controllers/user.controller";
import validate from "../middlewares/validate.middleware";
import { updateUserRoleSchema, updateUserStatusSchema } from "../validators/user.validator";

const router = Router();

router.get(
  "/",
  authMiddleware,
  authorize("ADMIN"),
  getAllUsers
);


router.patch(
  "/:id/role",
  authMiddleware,
  authorize("ADMIN"),
  validate(updateUserRoleSchema),
  updateUserRole
);


router.patch(
  "/:id/status",
  authMiddleware,
  authorize("ADMIN"),
  validate(updateUserStatusSchema),
  updateUserStatus
);



export default router;


