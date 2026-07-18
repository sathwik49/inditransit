import express, { Request, Response } from "express";
import "dotenv/config";
import { corsHandler } from "./middleware/corsHandler.js";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { config } from "./config/config.js";
import errorHandler from "./middleware/errorHandler.js";
import { reqLogHandler } from "./middleware/reqLogger.js";
import RedisClient from "./config/redis.js";
import { logger } from "./utils/logger.js";
import routes from "./routes/auth.route.js";
import {
  connectKafkaProducer,
  disconnectKafkaProducer,
} from "./kafka/producer/producer.js";
import { startOutBoxRelayWorker, stopOutboxRelay } from "./workers/outboxRelayWorker.js";

const app = express();

app.use(corsHandler);
app.use(helmet());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(reqLogHandler);

app.get("/health", (req: Request, res: Response) => {
  return res.status(200).json({ message: "Auth Service is Healthy" });
});

app.use(routes);

app.use(errorHandler);

async function startServer() {
  try {
    RedisClient.getInstance();
    await connectKafkaProducer();
    startOutBoxRelayWorker();
    app.listen(config.PORT, () => {
      logger.info(`${config.SERVICE_NAME} is running on port ${config.PORT}`);
    });
  } catch (error) {
    logger.error(error);
    await RedisClient.getInstance().quit(() =>
      logger.info("Disconnected from Redis Server"),
    );
    await disconnectKafkaProducer();
    stopOutboxRelay()
    process.exit(1);
  }
}

startServer();
