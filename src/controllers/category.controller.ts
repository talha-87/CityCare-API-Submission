
import { RequestHandler } from "express";
import prisma from "../lib/prisma";

export const createCategory: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const { name, description, departmentId } = req.body;

    const department = await prisma.department.findUnique({
      where: {
        id: departmentId,
      },
    });

    if (!department || !department.isActive) {
      res.status(404).json({
        success: false,
        message: "Department not found or inactive",
        errors: [],
      });
      return;
    }

    const category = await prisma.category.create({
      data: {
        name,
        description,
        departmentId,
      },
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        success: false,
        message: "Category already exists in this department",
        errors: [],
      });
      return;
    }

    next(error);
  }
};





export const getAllCategories: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
        department: {
          isActive: true,
        },
      },
      include: {
        department: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};






export const getCategoryById: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const id = req.params.id as string;

    const category = await prisma.category.findUnique({
      where: {
        id,
      },
      include: {
        department: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found",
        errors: [],
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Category retrieved successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};






export const updateCategory: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const id = req.params.id as string;
    const { name, description, departmentId } = req.body;

    const existingCategory = await prisma.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      res.status(404).json({
        success: false,
        message: "Category not found",
        errors: [],
      });
      return;
    }

    if (departmentId !== undefined) {
      const department = await prisma.department.findUnique({
        where: { id: departmentId },
      });

      if (!department || !department.isActive) {
        res.status(404).json({
          success: false,
          message: "Department not found or inactive",
          errors: [],
        });
        return;
      }
    }

    const updatedCategory = await prisma.category.update({
      where: { id },
      data: {
        name,
        description,
        departmentId,
      },
    });

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: updatedCategory,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        success: false,
        message: "Category already exists in this department",
        errors: [],
      });
      return;
    }

    next(error);
  }
};






export const updateCategoryStatus: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const id = req.params.id as string;
    const { isActive } = req.body;

    const existingCategory = await prisma.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      res.status(404).json({
        success: false,
        message: "Category not found",
        errors: [],
      });
      return;
    }

    const updatedCategory = await prisma.category.update({
      where: { id },
      data: { isActive },
    });

    res.status(200).json({
      success: true,
      message: "Category status updated successfully",
      data: updatedCategory,
    });
  } catch (error) {
    next(error);
  }
};
