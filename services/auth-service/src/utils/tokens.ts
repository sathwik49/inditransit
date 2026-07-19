import jwt, { JwtPayload } from "jsonwebtoken";
import { config } from "../config/config.js";
import { AuthError } from "./error.js";

export const getTokens = (payload: any) => {
  const accessTokenPrivateKey = Buffer.from(
    config.JWT_ACCESS_TOKEN_PRIVATE_KEY,
    "base64",
  ).toString("utf-8");
  const accessToken = jwt.sign(payload, accessTokenPrivateKey, {
    expiresIn: config.JWT_ACCESS_TOKEN_EXPIRY,
    algorithm: "RS256",
  });
  const refreshToken = jwt.sign(payload, config.JWT_REFRESH_TOKEN_SECRET, {
    expiresIn: config.JWT_REFRESH_TOKEN_EXPIRY,
  });
  return { accessToken, refreshToken };
};

interface JwtTokenPayload extends JwtPayload {
  accountId: string;
}

export const verifyRefreshToken = (token: string) => {
  try {
    const { accountId } = jwt.verify(
      token,
      config.JWT_REFRESH_TOKEN_SECRET,
    ) as JwtTokenPayload;
    return accountId;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new AuthError("Refresh token expired", "REFRESH_TOKEN_EXPIRED");
    }

    if (err instanceof jwt.JsonWebTokenError) {
      throw new AuthError("Invalid refresh token", "INVALID_REFRESH_TOKEN");
    }

    throw err;
  }
};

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
