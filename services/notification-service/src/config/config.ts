import "dotenv/config";
import { getEnv } from "../utils/getEnv.js";

export const config = {
  NODE_ENV: getEnv("NODE_ENV"),
  PORT: getEnv("PORT"),
  // ALLOWED_ORIGINS: getEnv("ALLOWED_ORIGINS"),
  SERVICE_NAME: getEnv("SERVICE_NAME"),

  SENDGRID_API_KEY: getEnv("SENDGRID_API_KEY"),
  SENDGRID_FROM_EMAIL: getEnv("SENDGRID_FROM_EMAIL"),

  KAFKA_CLIENT_ID: getEnv("KAFKA_CLIENT_ID"),
  KAFKA_BROKERS: getEnv("KAFKA_BROKERS"),
  KAFKA_GROUP_ID: getEnv("KAFKA_GROUP_ID"),
};
