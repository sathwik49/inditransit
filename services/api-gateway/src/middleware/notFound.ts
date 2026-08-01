import { NextFunction, Request, Response } from "express";
import { NotFoundError } from "../utils/error.js";

export const notFoundRouteHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  next(
    new NotFoundError(
      `Route ${req.method} ${req.path} not found`,
      "NOT_FOUND_ERROR",
    ),
  );
};
