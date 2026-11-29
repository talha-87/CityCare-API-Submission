
import { z } from "zod";

export const updateUserRoleSchema = z.object({
  role: z.enum(["CITIZEN", "STAFF", "ADMIN"], {
    message: "Invalid user role",
  }),
});



export const updateUserStatusSchema = z.object({
  isActive: z.boolean({
    message: "isActive must be true or false",
  }),
});
