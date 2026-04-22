import { StatusCodes } from "http-status-codes";
import logger from "../config/logger.js";

export function notFoundHandler(req, res) {
  res.status(StatusCodes.NOT_FOUND).json({ message: "Route not found" });
}

export function errorHandler(err, req, res, _next) {
  logger.error({
    message: err.message,
    stack: err.stack,
    method: req.method,
    path: req.path
  });

  const statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  res.status(statusCode).json({
    message: err.message || "Internal server error"
  });
}
