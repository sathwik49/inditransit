import { JwtPayload } from "jsonwebtoken";
import { config } from "../config/config.js";
import jwt from "jsonwebtoken";
import { AuthError } from "./error.js";

interface JwtTokenPayload extends JwtPayload {
  accountId: string;
}

export const verifyAccessToken = (token: string) => {
  try {
    const accessTokenPublicKey = Buffer.from(
      config.JWT_ACCESS_TOKEN_PUBLIC_KEY,
      "base64",
    ).toString("utf-8");
    const { accountId } = jwt.verify(
      token,
      accessTokenPublicKey,
    ) as JwtTokenPayload;
    return accountId;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new AuthError("Access token expired", "ACCESS_TOKEN_EXPIRED");
    }

    if (err instanceof jwt.JsonWebTokenError) {
      throw new AuthError("Invalid access token", "INVALID_ACCESS_TOKEN");
    }

    throw err;
  }
};
