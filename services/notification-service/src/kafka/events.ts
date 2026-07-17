export const events = {
  ACCOUNT_CREATED: "ACCOUNT_CREATED",
  SEND_OTP: "SEND_OTP",
  WELCOME_MAIL: "WELCOME_MAIL",
  PASSWORD_UPDATED: "PASSWORD_UPDATED",
} as const;

export type EventType = (typeof events)[keyof typeof events];