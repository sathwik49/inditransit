import { passwordUpdatedHandler } from "../handlers/passwordUpdated.js";
import { sendOTPHandler } from "../handlers/sendOTP.js";
import { welcomeEmailHandler } from "../handlers/welcomeMail.js";
import { events, EventType } from "../kafka/events.js";

export const eventHandler = async (event: {
  event: EventType;
  payload: any;
}) => {
  const handler = eventHandlersMap[event.event];
  if (!handler) return;
  await handler(event.payload);
};

export const eventHandlersMap: Partial<
  Record<EventType, (payload: any) => Promise<void>>
> = {
  [events.SEND_OTP]: sendOTPHandler,
  [events.WELCOME_MAIL]: welcomeEmailHandler,
  [events.PASSWORD_UPDATED]: passwordUpdatedHandler,
};
