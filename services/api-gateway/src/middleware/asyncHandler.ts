import { NextFunction, Request, Response } from "express";

type AsyncFunctionType = (
  req: Request,
  res: Response,
  next: NextFunction,
) => any;

export const asyncHandler = (fn: AsyncFunctionType) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};
