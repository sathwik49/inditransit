import { config } from "../config/config.js";

export const redisKeys = {
  otpSession: function (otpSessionId: string) {
    return `${config.OTP_SESSION_KEY}:${otpSessionId}`;
  },
  otpAttempts: function (otpSessionId: string) {
    return `${config.OTP_ATTEMPTS_KEY}:${otpSessionId}`;
  },
  otpRequests: function (accountId: string) {
    return `${config.OTP_REQUESTS_KEY}:${accountId}`;
  },
  otpCooldown: function (accountId: string) {
    return `${config.OTP_COOLDOWN_KEY}:${accountId}`;
  },
};
