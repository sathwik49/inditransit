import { ErrorRequestHandler } from "express";
import { AppError } from "../utils/error.js";
import { ZodError } from "zod";
import { ApiResponse, buildResponse } from "../utils/index.js";

const errorHandler: ErrorRequestHandler = (err, req, res, next): any => {
  let statusCode = 500;

  let response: ApiResponse = buildResponse({
    success: false,
    message: "Internal Server Error",
    code: "INTERNAL_SERVER_ERROR",
    details: null,
  });

  if (err instanceof ZodError) {
    statusCode = 400;

    response = buildResponse({
      success: false,
      message: "Validation Failed",
      code: "VALIDATION_ERROR",
      details: err.issues.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
  } else if (err instanceof AppError) {
    statusCode = err.statusCode;

    response = buildResponse({
      success: false,
      message: err.message,
      code: err.code,
      details: err.details ?? null,
    });
  } else if (err instanceof SyntaxError) {
    statusCode = 400;

    response = buildResponse({
      success: false,
      message: "Invalid data format",
      code: "INVALID_DATA_FORMAT",
      details: null,
    });
  } else {
    console.error("Unhandled Error:", err);
  }

  return res.status(statusCode).json(response);
};

export default errorHandler;
