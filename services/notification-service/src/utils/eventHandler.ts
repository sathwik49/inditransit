import { passwordUpdatedHandler } from "../handlers/passwordUpdated.js";
import { sendOTPHandler } from "../handlers/sendOTP.js";
import { welcomeEmailHandler } from "../handlers/welcomeMail.js";
import { EVENTS } from "../kafka/index.js";

type HandlerFn = (payload: any) => Promise<void> | void;

export const eventMap: Record<string, HandlerFn> = {};

export const registerHandler = (eventName: string, handler: HandlerFn) => {
  eventMap[eventName] = handler;
};

export const registerEventHandlers = () => {
  registerHandler(EVENTS.SEND_OTP, sendOTPHandler);
  registerHandler(EVENTS.SEND_OTP, welcomeEmailHandler);
  registerHandler(EVENTS.PASSWORD_UPDATED, passwordUpdatedHandler);
};

export const eventHandler = async (event: any) => {
  const handler = eventMap[event.event];
  if (!handler) return;
  await handler(event.payload);
};
