import { and, eq, not } from "drizzle-orm";
import { db } from "../config/db.js";
import {
  accountProviders,
  accounts,
  outboxEvents,
  refreshTokens,
} from "../db/schema.js";
import {
  UserRegistrationSchemaType,
  UserLoginSchemaType,
} from "../validations/auth.validation.js";
import {
  AuthError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
  RateLimitError,
} from "../utils/error.js";
import bcrypt from "bcrypt";
import RedisClient from "../config/redis.js";
import {
  findAccountByEmail,
  generateOTP,
  generateRandomString,
  hashValue,
} from "../utils/index.js";
import { config } from "../config/config.js";
import { redisKeys } from "../utils/redisKeys.js";
import { getTokens, verifyRefreshToken } from "../utils/tokens.js";
import { verifyGoogleIdToken } from "../utils/google.js";
import { sendKafkaEvent } from "../kafka/producer/producer.js";
import { EVENTS, TOPICS } from "../kafka/index.js";

export const userRegistrationService = async (
  data: UserRegistrationSchemaType,
) => {
  const { email, password, name } = data;
  const [existingAccount] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.email, email))
    .limit(1);

  if (existingAccount) {
    throw new ConflictError("Account already exists");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const { otpSessionId, otpHash, account } = await db.transaction(
    async (tx) => {
      let [account] = await tx
        .insert(accounts)
        .values({
          email,
          lastLogin: new Date(),
          passwordHash,
          status: "ACTIVE",
        })
        .returning();
      await tx.insert(accountProviders).values({
        accountId: account.id,
        provider: "EMAIL",
        providerId: account.email,
      });

      await tx.insert(outboxEvents).values({
        topic: TOPICS.USER,
        event_name: EVENTS.USERS.ACCOUNT_CREATED,
        aggregateId: account.id,
        payload: JSON.stringify({
          event: EVENTS.USERS.ACCOUNT_CREATED,
          payload: {
            name,
            email: account.email,
            accountId: account.id,
          },
        }),
      });

      const otp = generateOTP(6);
      const otpHash = hashValue(otp);
      const otpSessionId = generateRandomString(20);

      console.log(otp);

      await tx.insert(outboxEvents).values({
        topic: TOPICS.NOTIFICATION,
        event_name: EVENTS.NOTIFICATIONS.SEND_OTP,
        aggregateId: account.id,
        payload: JSON.stringify({
          event: EVENTS.NOTIFICATIONS.SEND_OTP,
          payload: {
            email: account.email,
            otp,
            ttlMinutes: config.EMAIL_OTP_TTL_SEC / 60,
          },
        }),
      });

      return { otpSessionId, otpHash, account };
    },
  );

  const redis = RedisClient.getInstance();

  await redis.set(
    redisKeys.otpSession(otpSessionId),
    JSON.stringify({ otpHash, accountId: account.id, name }),
    "EX",
    config.EMAIL_OTP_TTL_SEC,
  );

  await redis.set(
    redisKeys.otpRequests(account.id),
    String(1),
    "EX",
    config.EMAIL_OTP_REQUESTS_TTL,
  );

  await redis.set(
    redisKeys.otpAttempts(otpSessionId),
    String(0),
    "EX",
    config.EMAIL_OTP_TTL_SEC,
  );

  await redis.set(
    redisKeys.otpCooldown(account.id),
    String(1),
    "EX",
    config.EMAIL_OTP_COOLDOWN_TTL_SEC,
  );

  return otpSessionId;
};

export const userLoginService = async (
  data: UserLoginSchemaType,
  ipAddr: string,
  userAgent: string,
) => {
  const { email, password } = data;
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.email, email))
    .limit(1);

  if (!account) {
    throw new AuthError("Invalid Credentials");
  }

  const isValidPassword = await bcrypt.compare(
    password,
    account.passwordHash as string,
  );

  if (!isValidPassword) {
    throw new AuthError("Invalid Credentials");
  }

  if (!account.emailVerified) {
    throw new ForbiddenError("Email not verified");
  }

  // const sessions = await db
  //   .select()
  //   .from(refreshTokens)
  //   .where(and(eq(refreshTokens.accountId, account.id)));

  // if (sessions.length >= 5) {
  //   throw new BadRequestError("Too Many Sessions", "TOO_MANY_SESSIONS");
  // }

  const { accessToken, refreshToken } = getTokens({
    accountId: account.id,
  });

  const refreshTokenHash = hashValue(refreshToken);

  const refreshTokenExpiry = new Date(
    Date.now() +
      parseInt(config.JWT_REFRESH_TOKEN_EXPIRY_DAYS) * 24 * 60 * 60 * 1000,
  );

  await db.transaction(async (tx) => {
    await tx
      .update(accounts)
      .set({
        lastLogin: new Date(),
      })
      .where(eq(accounts.id, account.id));

    await tx.insert(refreshTokens).values({
      accountId: account.id,
      tokenHash: refreshTokenHash,
      expiresAt: refreshTokenExpiry,
      ipAddr,
      userAgent,
    });
  });

  return { accessToken, refreshToken };
};

export const verifyEmailService = async (
  otpSessionId: string,
  otp: string,
  ipAddr: string,
  userAgent: string,
) => {
  const redis = RedisClient.getInstance();

  const otpSession = await redis.get(redisKeys.otpSession(otpSessionId));

  if (!otpSession) {
    throw new BadRequestError("Invalid OTP session or OTP expired.");
  }

  const sessionPayload: {
    accountId: string;
    otpHash: string;
    name: string;
  } = JSON.parse(otpSession);

  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.id, sessionPayload.accountId));

  if (account.emailVerified) {
    throw new BadRequestError("Email Already verified.You can proceed");
  }

  const attempts = Number(
    (await redis.get(redisKeys.otpAttempts(otpSessionId))) || "0",
  );

  if (attempts >= config.MAX_OTP_ATTEMPTS) {
    throw new RateLimitError(
      "Too many failed verification attempts. Please try agin later.",
    );
  }

  if (hashValue(otp) !== sessionPayload.otpHash) {
    await redis.incr(redisKeys.otpAttempts(otpSessionId));

    throw new BadRequestError("Invalid OTP.");
  }

  const { accessToken, refreshToken } = getTokens({
    accountId: sessionPayload.accountId,
  });

  const refreshTokenHash = hashValue(refreshToken);

  const refreshTokenExpiry = new Date(
    Date.now() +
      parseInt(config.JWT_REFRESH_TOKEN_EXPIRY_DAYS) * 24 * 60 * 60 * 1000,
  );

  await db.transaction(async (tx) => {
    await tx
      .update(accounts)
      .set({
        emailVerified: true,
        status: "ACTIVE",
        lastLogin: new Date(),
      })
      .where(eq(accounts.id, sessionPayload.accountId));

    await tx.insert(refreshTokens).values({
      accountId: sessionPayload.accountId,
      tokenHash: refreshTokenHash,
      expiresAt: refreshTokenExpiry,
      ipAddr,
      userAgent,
    });

    await tx.insert(outboxEvents).values({
      topic: TOPICS.USER,
      event_name: EVENTS.USERS.ACCOUNT_VERIFIED,
      aggregateId: account.id,
      payload: JSON.stringify({
        event: EVENTS.USERS.ACCOUNT_VERIFIED,
        payload: {
          email: account.email,
          accountId: account.id,
        },
      }),
    });

    await tx.insert(outboxEvents).values({
      topic: TOPICS.NOTIFICATION,
      event_name: EVENTS.NOTIFICATIONS.WELCOME_MAIL,
      aggregateId: account.id,
      payload: JSON.stringify({
        event: EVENTS.NOTIFICATIONS.WELCOME_MAIL,
        paylaod: {
          email: account.email,
          name: sessionPayload.name,
        },
      }),
    });
  });

  await redis.del(
    redisKeys.otpSession(otpSessionId),
    redisKeys.otpAttempts(otpSessionId),
    redisKeys.otpCooldown(account.id),
  );

  return {
    accessToken,
    refreshToken,
  };
};

export const userLogoutService = async (
  accountId: string,
  refreshToken: string,
) => {
  const refreshTokenHash = hashValue(refreshToken);
  await db
    .update(refreshTokens)
    .set({
      revokedAt: new Date(),
    })
    .where(
      and(
        eq(refreshTokens.accountId, accountId),
        eq(refreshTokens.tokenHash, refreshTokenHash),
      ),
    );
  return;
};

export const rotateRefreshTokenService = async (
  refreshToken: string,
  ipAddr: string,
  userAgent: string,
) => {
  const accountId = verifyRefreshToken(refreshToken);

  const oldRefreshTokenHash = hashValue(refreshToken);

  const [tokenData] = await db
    .select()
    .from(refreshTokens)
    .where(
      and(
        eq(refreshTokens.tokenHash, oldRefreshTokenHash),
        eq(refreshTokens.accountId, accountId),
      ),
    );

  if (!tokenData || tokenData.expiresAt < new Date() || tokenData.revokedAt) {
    throw new AuthError("Invalid refresh token", "INVALID_REFRESH_TOKEN");
  }

  const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
    getTokens({
      accountId,
    });

  const newRefreshTokenHash = hashValue(newRefreshToken);

  const expiry = new Date(
    Date.now() +
      Number(config.JWT_REFRESH_TOKEN_EXPIRY_DAYS) * 24 * 60 * 60 * 1000,
  );

  await db.transaction(async (tx) => {
    await tx
      .update(refreshTokens)
      .set({
        revokedAt: new Date(),
      })
      .where(
        and(
          eq(refreshTokens.tokenHash, oldRefreshTokenHash),
          eq(refreshTokens.accountId, accountId),
        ),
      );

    await tx.insert(refreshTokens).values({
      accountId,
      tokenHash: newRefreshTokenHash,
      expiresAt: expiry,
      ipAddr,
      userAgent,
    });
  });

  return {
    newAccessToken,
    newRefreshToken,
  };
};

export const googleLoginService = async (googleIdToken: string) => {
  const payload = await verifyGoogleIdToken(googleIdToken);

  const email = payload.email;
  const sub = payload.sub;

  if (!email || !sub || !payload.email_verified) {
    throw new AuthError("Invalid Google account", "INVALID_GOOGLE_ACCOUNT");
  }

  const [existingProvider] = await db
    .select()
    .from(accountProviders)
    .where(
      and(
        eq(accountProviders.provider, "GOOGLE"),
        eq(accountProviders.providerId, sub),
      ),
    )
    .limit(1);

  let account;

  if (existingProvider) {
    [account] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.id, existingProvider.accountId))
      .limit(1);
  } else {
    const [existingAccount] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.email, email))
      .limit(1);

    if (existingAccount) {
      account = existingAccount;

      await db.insert(accountProviders).values({
        accountId: account.id,
        provider: "GOOGLE",
        providerId: sub,
      });
    } else {
      [account] = await db.transaction(async (tx) => {
        const [newAccount] = await tx
          .insert(accounts)
          .values({
            email,
            emailVerified: true,
            status: "ACTIVE",
            lastLogin: new Date(),
          })
          .returning();

        await tx.insert(accountProviders).values({
          accountId: newAccount.id,
          provider: "GOOGLE",
          providerId: sub,
        });

        return [newAccount];
      });
    }
  }

  const { accessToken, refreshToken } = getTokens({
    accountId: account.id,
  });

  const refreshTokenHash = hashValue(refreshToken);

  await db.transaction(async (tx) => {
    await tx
      .update(accounts)
      .set({
        lastLogin: new Date(),
      })
      .where(eq(accounts.id, account.id));

    await tx.insert(refreshTokens).values({
      accountId: account.id,
      tokenHash: refreshTokenHash,
      expiresAt: new Date(
        Date.now() + config.JWT_REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
      ),
    });
  });

  return {
    accessToken,
    refreshToken,
  };
};

export const sendOTPService = async (email: string) => {
  const account = await findAccountByEmail(email);
  const redis = RedisClient.getInstance();

  const inCooldown = await redis.get(redisKeys.otpCooldown(account.id));
  if (inCooldown) {
    throw new BadRequestError(
      `Please try after ${inCooldown}s`,
      "COOLDOWN_ERROR",
      { cooldown: inCooldown, units: "sec" },
    );
  }

  const requests = await redis.get(redisKeys.otpRequests(account.id));
  if (requests !== null && Number(requests) >= config.MAX_OTP_REQUESTS) {
    throw new RateLimitError("Too Many OTP Requests.Please try later");
  }

  const otp = generateOTP(6);
  const otpHash = hashValue(otp);
  const otpSessionId = generateRandomString(20);

  console.log(otp);

  await sendKafkaEvent(TOPICS.NOTIFICATION, account.id, {
    event: EVENTS.NOTIFICATIONS.SEND_OTP,
    payload: {
      email,
      otp,
      ttlMinutes: config.EMAIL_OTP_TTL_SEC / 60,
    },
  });

  await redis.set(
    redisKeys.otpSession(otpSessionId),
    JSON.stringify({
      otpHash,
      accountId: account.id,
    }),
    "EX",
    config.EMAIL_OTP_TTL_SEC,
  );

  await redis.set(
    redisKeys.otpAttempts(otpSessionId),
    String(0),
    "EX",
    config.EMAIL_OTP_TTL_SEC,
  );

  if (requests === null) {
    await redis.set(
      redisKeys.otpRequests(account.id),
      String(1),
      "EX",
      config.EMAIL_OTP_REQUESTS_TTL,
    );
  } else {
    await redis.incr(redisKeys.otpRequests(account.id));
  }

  await redis.set(
    redisKeys.otpCooldown(account.id),
    "1",
    "EX",
    config.EMAIL_OTP_COOLDOWN_TTL_SEC,
  );

  return otpSessionId;
};

export const verifyOTPService = async (otpSessionId: string, otp: string) => {
  const redis = RedisClient.getInstance();

  const otpSession = await redis.get(redisKeys.otpSession(otpSessionId));

  if (!otpSession) {
    throw new BadRequestError("Invalid OTP session or OTP expired.");
  }

  const sessionPayload: {
    accountId: string;
    otpHash: string;
    name: string;
  } = JSON.parse(otpSession);

  const attempts = Number(await redis.get(redisKeys.otpAttempts(otpSessionId)));

  if (attempts >= config.MAX_OTP_ATTEMPTS) {
    throw new RateLimitError(
      "Too many failed verification attempts. Please try agin later.",
    );
  }

  if (hashValue(otp) !== sessionPayload.otpHash) {
    await redis.incr(redisKeys.otpAttempts(otpSessionId));

    throw new BadRequestError("Invalid OTP.");
  }

  await redis.del(
    redisKeys.otpSession(otpSessionId),
    redisKeys.otpAttempts(otpSessionId),
    redisKeys.otpCooldown(sessionPayload.accountId),
  );

  return;
};

export const forgotPasswordService = async (email: string) => {
  const account = await findAccountByEmail(email);
  return await sendOTPService(account.email);
};

export const resetPasswordService = async (
  email: string,
  password: string,
  otpSessionId: string,
  otp: string,
) => {
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.email, email));

  if (!account) {
    throw new AuthError("Email doesn't exist");
  }

  await verifyOTPService(otpSessionId, otp);

  const passwordHash = await bcrypt.hash(password, 10);
  await db
    .update(accounts)
    .set({
      passwordHash,
    })
    .where(eq(accounts.email, email));

  // PASSWORD_UPDATED EVENT
  await sendKafkaEvent(TOPICS.NOTIFICATION, account.id, {
    event: EVENTS.NOTIFICATIONS.PASSWORD_UPDATED,
    payload: {
      email: account.email,
    },
  });
  return;
};
