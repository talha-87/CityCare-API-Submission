
import { z } from "zod";

export const createAssignmentSchema = z.object({
  staffId: z
    .string()
    .uuid("Invalid staff ID"),
});



export const updateAssignmentStatusSchema = z.object({
  status: z.enum(["IN_PROGRESS", "RESOLVED"], {
    message: "Status must be IN_PROGRESS or RESOLVED",
  }),
});
