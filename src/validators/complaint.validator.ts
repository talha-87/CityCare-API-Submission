
import { z } from "zod";

export const createComplaintSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(150, "Title cannot exceed 150 characters"),

  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters"),

  location: z
    .string()
    .trim()
    .min(5, "Location must be at least 5 characters"),

  latitude: z
    .number()
    .min(-90)
    .max(90)
    .optional(),

  longitude: z
    .number()
    .min(-180)
    .max(180)
    .optional(),

  categoryId: z
    .string()
    .uuid("Invalid category ID"),
});






export const updateComplaintSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, "Title must be at least 5 characters")
      .max(150, "Title cannot exceed 150 characters")
      .optional(),

    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .optional(),

    location: z
      .string()
      .trim()
      .min(5, "Location must be at least 5 characters")
      .optional(),

    latitude: z
      .number()
      .min(-90)
      .max(90)
      .nullable()
      .optional(),

    longitude: z
      .number()
      .min(-180)
      .max(180)
      .nullable()
      .optional(),

    categoryId: z
      .string()
      .uuid("Invalid category ID")
      .optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.location !== undefined ||
      data.latitude !== undefined ||
      data.longitude !== undefined ||
      data.categoryId !== undefined,
    {
      message: "At least one field is required",
    }
  );
