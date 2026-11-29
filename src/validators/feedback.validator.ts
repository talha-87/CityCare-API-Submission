
import { z } from "zod";

export const createFeedbackSchema = z.object({
  rating: z
    .number()
    .int("Rating must be a whole number")
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot be more than 5"),

  comment: z
    .string()
    .max(500, "Comment cannot exceed 500 characters")
    .optional(),
});
