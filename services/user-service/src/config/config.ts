import { getEnv } from "../utils/getEnv.js";

export const config = {
  NODE_ENV: getEnv("NODE_ENV"),
  PORT: getEnv("PORT"),
  SERVICE_NAME: getEnv("SERVICE_NAME"),

  REDIS_URL: getEnv("REDIS_URL"),
  DATABASE_URL: getEnv("DATABASE_URL"),

  KAFKA_CLIENT_ID: getEnv("KAFKA_CLIENT_ID"),
  KAFKA_BROKERS: getEnv("KAFKA_BROKERS"),
  KAFKA_CONSUMER_GROUP_ID: getEnv("KAFKA_CONSUMER_GROUP_ID"),

  JWT_ACCESS_TOKEN_PUBLIC_KEY: getEnv("JWT_ACCESS_TOKEN_PUBLIC_KEY"),
};
