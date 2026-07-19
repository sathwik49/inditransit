import { NextFunction, Request, Response } from "express";
import { AuthError } from "../utils/error.js";
import { verifyAccessToken } from "../utils/tokens.js";
import { findUserByAccountId } from "../utils/index.js";

export const verifyAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AuthError("Access token missing", "ACCESS_TOKEN_MISSING");
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      throw new AuthError("Invalid access token", "INVALID_ACCESS_TOKEN");
    }

    const accountId = verifyAccessToken(token);

    const user = await findUserByAccountId(accountId);

    req.userData = user;

    next();
  } catch (error) {
    next(error);
  }
};
