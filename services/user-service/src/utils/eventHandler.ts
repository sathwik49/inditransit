import { accountCreatedHandler } from "../kafka/handlers/accountCreated.js";
import { accountVerified } from "../kafka/handlers/accountVerified.js";
import { EVENTS } from "../kafka/index.js";

type HandlerFn = (payload: any) => Promise<void> | void;

export const eventMap: Record<string, HandlerFn> = {};

export const registerHandler = (eventName: string, handler: HandlerFn) => {
  eventMap[eventName] = handler;
};

export const registerEventHandlers = () => {
  registerHandler(EVENTS.USERS.ACCOUNT_CREATED, accountCreatedHandler);
  registerHandler(EVENTS.USERS.ACCOUNT_VERIFIED, accountVerified);
};

export const eventHandler = async (event: any) => {
  const handler = eventMap[event.event];
  if (!handler) return;
  await handler(event.payload);
};
