import { Redis } from "ioredis";
import { config } from "./config.js";
import { logger } from "../utils/logger.js";

class RedisClient {
  static instance: Redis;

  constructor() {}

  static getInstance() {
    if (!RedisClient.instance) {
      RedisClient.instance = new Redis(config.REDIS_URL, {
        maxRetriesPerRequest: 3,
        retryStrategy(times) {
          return Math.min(times * 50, 2000);
        },
      });
      RedisClient.setUpEventListeners();
    }
    return RedisClient.instance;
  }

  static setUpEventListeners() {
    RedisClient.instance.on("connecting", () => {
      logger.info("Connecting to Redis...");
    });

    RedisClient.instance.on("ready", () => {
      logger.info("Connected to Redis");
    });

    RedisClient.instance.on("error", (err) => {
      logger.error("Couldn't connect to Redis: " + err);
    });

    RedisClient.instance.on("close", () => {
      logger.info("Disconnected from Redis");
    });
  }
}

export default RedisClient;
