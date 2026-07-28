import { getEnv } from "../utils/getEnv.js";

export const config = {
  NODE_ENV: getEnv("NODE_ENV"),
  PORT: getEnv("PORT"),
  SERVICE_NAME: getEnv("SERVICE_NAME"),

  REDIS_URL: getEnv("REDIS_URL"),
  DATABASE_URL: getEnv("DATABASE_URL"),
  INVENTORY_SERVICE_URL: getEnv("INVENTORY_SERVICE_URL"),

  KAFKA_CLIENT_ID: getEnv("KAFKA_CLIENT_ID"),
  KAFKA_BROKER_URL: getEnv("KAFKA_BROKER_URL"),
};
