
import { z } from "zod";

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(2, "Department name must be at least 2 characters"),

  description: z.string().optional(),
});



export const updateDepartmentSchema = z.object({
  name: z.string().trim().min(2, "Department name must be at least 2 characters").optional(),

  description: z.string().optional(),
}).refine(
  (data) => data.name !== undefined || data.description !== undefined,
  {
    message: "At least one field is required",
  }
);




export const updateDepartmentStatusSchema = z.object({
  isActive: z.boolean({
    message: "isActive must be true or false",
  }),
});
