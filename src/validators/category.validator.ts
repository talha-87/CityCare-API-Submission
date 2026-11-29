
import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name must be at least 2 characters"),

  description: z.string().optional(),

  departmentId: z.string().uuid("Invalid department ID"),
});






export const updateCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name must be at least 2 characters").optional(),

  description: z.string().optional(),

  departmentId: z.string().uuid("Invalid department ID").optional(),
}).refine(
  (data) =>
    data.name !== undefined || data.description !== undefined || data.departmentId !== undefined,
  {
    message: "At least one field is required",
  }
);






export const updateCategoryStatusSchema = z.object({
  isActive: z.boolean({
    message: "isActive must be true or false",
  }),
});
