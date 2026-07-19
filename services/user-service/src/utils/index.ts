import { createHmac, randomInt } from "crypto";
import { config } from "../config/config.js";
import { randomBytes } from "crypto";
import { db } from "../config/db.js";
import { users } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { AuthError } from "./error.js";

export const hashValue = (value: string) => {
  return createHmac("sha256", "").update(value).digest("hex");
};

export const generateOTP = (length: number) => {
  const min = 10 ** (length - 1);
  const max = 10 ** length;

  return randomInt(min, max).toString();
};

export const generateRandomString = (length: number) => {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  if (length <= 0) return "";
  let result = "";
  const bytes = randomBytes(length);
  for (let i = 0; i < length; i++) {
    const idx = bytes[i] % chars.length;
    result += chars[idx];
  }
  return result;
};

export type ApiResponse<T = unknown> = {
  success: boolean;
  message: string;
  code: string | null;
  details: T | null;
};

export const buildResponse = <T = unknown>({
  success,
  message,
  code = null,
  details = null,
}: ApiResponse<T>) => {
  return {
    success,
    message,
    code,
    details,
  };
};

export const findUserByAccountId = async (accountId: string) => {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.accountId, accountId));

  if (!user) {
    throw new AuthError("Invalid access token", "INVALID_ACCESS_TOKEN");
  }

  return user;
};

export const findUserByEmail = async (email: string) => {
  const [user] = await db.select().from(users).where(eq(users.email, email));

  if (!user) {
    throw new AuthError("User doesn't exist");
  }

  return user;
};
