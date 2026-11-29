
import { RequestHandler } from "express";
import prisma from "../lib/prisma";

export const createDepartment: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const { name, description } = req.body;

    const department = await prisma.department.create({
      data: {
        name,
        description,
      },
    });

    res.status(201).json({
      success: true,
      message: "Department created successfully",
      data: department,
    });
  } catch(error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        success: false,
        message: "Department already exists",
        errors: [],
      });
      return;
    }

    next(error);
  }
};




export const getAllDepartments: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const departments = await prisma.department.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Departments retrieved successfully",
      data: departments,
    });
  } catch (error) {
    next(error);
  }
};





export const getDepartmentById: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const id = req.params.id as string;

    const department = await prisma.department.findUnique({
      where: {
        id,
      },
    });

    if (!department) {
      res.status(404).json({
        success: false,
        message: "Department not found",
        errors: [],
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Department retrieved successfully",
      data: department,
    });
  } catch (error) {
    next(error);
  }
};






export const updateDepartment: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const id = req.params.id as string;
    const { name, description } = req.body;

    const existingDepartment = await prisma.department.findUnique({
      where: { id },
    });

    if (!existingDepartment) {
      res.status(404).json({
        success: false,
        message: "Department not found",
        errors: [],
      });
      return;
    }

    const updatedDepartment = await prisma.department.update({
      where: { id },
      data: {
        name,
        description,
      },
    });

    res.status(200).json({
      success: true,
      message: "Department updated successfully",
      data: updatedDepartment,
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
        message: "Department name already exists",
        errors: [],
      });
      return;
    }

    next(error);
  }
};





export const updateDepartmentStatus: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const id = req.params.id as string;
    const { isActive } = req.body;

    const existingDepartment = await prisma.department.findUnique({
      where: { id },
    });

    if (!existingDepartment) {
      res.status(404).json({
        success: false,
        message: "Department not found",
        errors: [],
      });
      return;
    }

    const updatedDepartment = await prisma.department.update({
      where: { id },
      data: { isActive },
    });

    res.status(200).json({
      success: true,
      message: "Department status updated successfully",
      data: updatedDepartment,
    });
  } catch (error) {
    next(error);
  }
};
