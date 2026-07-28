import "dotenv/config";
import express from "express";
import errorHandler from "./middleware/errorHandler.js";
import { corsHandler } from "./middleware/corsHandler.js";
import helmet from "helmet";
import { reqLogHandler } from "./middleware/reqLogger.js";
import cookieParser from "cookie-parser";
import { logger } from "./utils/logger.js";
import RedisClient from "./config/redis.js";
import { config } from "./config/config.js";
import router from "./routes/index.route.js";
import {
  connectKafkaProducer,
  disconnectKafkaProducer,
} from "./kafka/producer/producer.js";

const app = express();

app.use(corsHandler);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet({}));
app.use(reqLogHandler);

app.use(router);

app.use(errorHandler);

async function startServer() {
  try {
    RedisClient.getInstance();
    await connectKafkaProducer();
    app.listen(config.PORT, () =>
      logger.info(`${config.SERVICE_NAME} is running on port ${config.PORT}`),
    );
  } catch (error) {
    logger.error("Error: " + error);
    await disconnectKafkaProducer();
    process.exit(1);
  }
}

startServer();
