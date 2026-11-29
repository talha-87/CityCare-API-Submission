import { ErrorRequestHandler } from "express";

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  console.error("API error on", req.method, req.originalUrl, "->", err);

  const statusCode = Number(err?.statusCode) || 500;
  const message =
    statusCode === 500 ? "Internal Server Error" : err?.message || "Request failed";

  res.status(statusCode).json({
    success: false,
    message,
    errors: [],
  });
};

export default errorHandler;
