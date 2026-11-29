import { ErrorRequestHandler } from "express";

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  const statusCode = Number(err?.statusCode) || 500;
  const message = statusCode === 500 ? "Internal Server Error" : err?.message || "Request failed";

  res.status(statusCode).json({
    success: false,
    message,
    errors: [],
  });
};

export default errorHandler;
