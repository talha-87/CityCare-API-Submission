
import { Router } from "express";

import authMiddleware from "../middlewares/auth.middleware";
import authorize from "../middlewares/role.middleware";
import validate from "../middlewares/validate.middleware";

import { createCategory, getAllCategories, getCategoryById,updateCategory, updateCategoryStatus } from "../controllers/category.controller";
import { createCategorySchema,updateCategorySchema, updateCategoryStatusSchema } from "../validators/category.validator";

const router = Router();

router.get("/", getAllCategories);

router.get("/:id", getCategoryById);

router.post(
  "/",
  authMiddleware,
  authorize("ADMIN"),
  validate(createCategorySchema),
  createCategory
);



router.patch(
  "/:id",
  authMiddleware,
  authorize("ADMIN"),
  validate(updateCategorySchema),
  updateCategory
);



router.patch(
  "/:id/status",
  authMiddleware,
  authorize("ADMIN"),
  validate(updateCategoryStatusSchema),
  updateCategoryStatus
);


export default router;
