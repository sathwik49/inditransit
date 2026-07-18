import { NextFunction, Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { z } from "zod";
import {
  emailSchema,
  passwordSchema,
  userLoginSchema,
  userRegistrationSchema,
} from "../validations/auth.validation.js";
import {
  forgotPasswordService,
  googleLoginService,
  sendOTPService,
  rotateRefreshTokenService,
  userLoginService,
  userLogoutService,
  userRegistrationService,
  verifyEmailService,
  verifyOTPService,
  resetPasswordService,
} from "../services/auth.service.js";
import { AuthError, BadRequestError, ValidationError } from "../utils/error.js";
import { config } from "../config/config.js";
import { buildResponse } from "../utils/index.js";

export const userRegistrationController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const validation = z.safeParse(userRegistrationSchema, req.body);
    if (!validation.success) {
      throw validation.error;
    }
    const otpSessionId = await userRegistrationService(validation.data);

    res.cookie(config.OTP_SESSION_COOKIE_KEY, otpSessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      expires: new Date(
        Date.now() + parseInt(config.OTP_SESSION_COOKIE_EXPIRY_MIN) * 60 * 1000,
      ),
    });

    return res.status(201).json(
      buildResponse({
        success: true,
        message: "OTP Sent",
        details: null,
        code: null,
      }),
    );
  },
);

export const userLoginController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const validation = z.safeParse(userLoginSchema, req.body);
    if (!validation.success) {
      throw validation.error;
    }
    const { accessToken, refreshToken } = await userLoginService(
      validation.data,
      req.ip || "",
      req.headers["user-agent"] || "",
    );

    res.cookie(config.JWT_REFRESH_TOKEN_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      expires: new Date(
        Date.now() +
          parseInt(config.JWT_REFRESH_TOKEN_EXPIRY_DAYS) * 24 * 60 * 60 * 1000,
      ),
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Logged in successfully",
        details: {
          accessToken,
        },
        code: null,
      }),
    );
  },
);

export const verifyEmailController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { otp } = req.body;
    if (!otp || otp.length !== 6 || typeof otp !== "string") {
      throw new ValidationError("Invalid OTP");
    }

    const otpSessionId = req.cookies[config.OTP_SESSION_COOKIE_KEY];
    if (!otpSessionId) {
      throw new BadRequestError(
        "Invalid OTP Session.Please request another OTP.",
      );
    }

    const { accessToken, refreshToken } = await verifyEmailService(
      otpSessionId,
      otp,
      req.ip || "",
      req.headers["user-agent"] || "",
    );

    res.cookie(config.JWT_REFRESH_TOKEN_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      expires: new Date(
        Date.now() +
          parseInt(config.JWT_REFRESH_TOKEN_EXPIRY_DAYS) * 24 * 60 * 60 * 1000,
      ),
    });

    return res
      .clearCookie(config.OTP_SESSION_COOKIE_KEY)
      .status(200)
      .json(
        buildResponse({
          success: true,
          message: "Email Verified",
          details: {
            accessToken,
          },
          code: null,
        }),
      );
  },
);

export const userLogoutController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const accountId = req.account.id;
    const refreshToken = req.cookies[config.JWT_REFRESH_TOKEN_COOKIE_NAME];
    if (!refreshToken) {
      throw new AuthError("No Session.You can proceed");
    }

    await userLogoutService(accountId, refreshToken as string);

    res
      .clearCookie(config.JWT_REFRESH_TOKEN_COOKIE_NAME)
      .status(200)
      .json(
        buildResponse({
          success: true,
          message: "Logged out successfully",
          details: null,
          code: null,
        }),
      );
  },
);

export const rotateRefreshTokenController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const refreshToken = req.cookies[config.JWT_REFRESH_TOKEN_COOKIE_NAME];
    if (!refreshToken) {
      throw new AuthError("No Session.Please login");
    }
    const { newAccessToken, newRefreshToken } = await rotateRefreshTokenService(
      refreshToken,
      req.ip || "",
      req.headers["user-agent"] || "",
    );

    res.cookie(config.JWT_REFRESH_TOKEN_COOKIE_NAME, newRefreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      expires: new Date(
        Date.now() +
          parseInt(config.JWT_REFRESH_TOKEN_EXPIRY_DAYS) * 24 * 60 * 60 * 1000,
      ),
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Success",
        details: {
          accessToken: newAccessToken,
        },
        code: null,
      }),
    );
  },
);

export const googleLoginController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { googleIdToken } = req.body;
    if (!googleIdToken || typeof googleIdToken !== "string") {
      throw new BadRequestError("Invalid Google ID Token");
    }
    const { accessToken, refreshToken } =
      await googleLoginService(googleIdToken);

    res.cookie(config.JWT_REFRESH_TOKEN_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      expires: new Date(
        Date.now() +
          parseInt(config.JWT_REFRESH_TOKEN_EXPIRY_DAYS) * 24 * 60 * 60 * 1000,
      ),
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Success",
        details: {
          accessToken,
        },
        code: null,
      }),
    );
  },
);

export const resendOTPController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body;
    const validation = z.safeParse(emailSchema, email);
    if (!validation.success) {
      throw new ValidationError("Invalid Email Format");
    }
    const otpSessionId = await sendOTPService(email);

    res.cookie(config.OTP_SESSION_COOKIE_KEY, otpSessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      expires: new Date(
        Date.now() + parseInt(config.OTP_SESSION_COOKIE_EXPIRY_MIN) * 60 * 1000,
      ),
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "OTP Sent",
        details: null,
        code: null,
      }),
    );
  },
);

// export const verifyOTPController = asyncHandler(
//   async (req: Request, res: Response, next: NextFunction) => {
//     const { otp } = req.body;
//     if (!otp || otp.length !== 6 || typeof otp !== "string") {
//       throw new ValidationError("Invalid OTP");
//     }

//     const otpSessionId = req.cookies[config.OTP_SESSION_COOKIE_KEY];
//     if (!otpSessionId) {
//       throw new BadRequestError(
//         "Invalid OTP Session.Please request another OTP.",
//       );
//     }

//     await verifyOTPService(otpSessionId, otp);

//     return res
//       .clearCookie(config.OTP_SESSION_COOKIE_KEY)
//       .status(200)
//       .json(
//         buildResponse({
//           success: true,
//           message: "OTP Verified",
//           details: null,
//           code: null,
//         }),
//       );
//   },
// );

export const forgotPasswordController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body;

    const otpSessionId = await forgotPasswordService(email);

    res.cookie(config.OTP_SESSION_COOKIE_KEY, otpSessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      expires: new Date(
        Date.now() + parseInt(config.OTP_SESSION_COOKIE_EXPIRY_MIN) * 60 * 1000,
      ),
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "OTP Sent",
        details: null,
        code: null,
      }),
    );
  },
);

export const resetPasswordController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { password, email } = req.body;
    const validation = z
      .object({
        email: emailSchema,
        password: passwordSchema,
      })
      .safeParse(req.body);

    if (!validation.success) {
      throw validation.error;
    }
    const { otp } = req.body;
    if (!otp || otp.length !== 6 || typeof otp !== "string") {
      throw new ValidationError("Invalid OTP");
    }

    const otpSessionId = req.cookies[config.OTP_SESSION_COOKIE_KEY];
    if (!otpSessionId) {
      throw new BadRequestError(
        "Invalid OTP Session.Please request another OTP.",
      );
    }

    await resetPasswordService(email, password, otpSessionId, otp);

    return res
      .status(200)
      .clearCookie(config.OTP_SESSION_COOKIE_KEY)
      .json(
        buildResponse({
          success: true,
          message: "Password updated successfully",
          details: null,
          code: null,
        }),
      );
  },
);
