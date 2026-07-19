import "dotenv/config";
import express, { Request, Response } from "express";
import errorHandler from "./middleware/errorHandler.js";
import { corsHandler } from "./middleware/corsHandler.js";
import helmet from "helmet";
import { reqLogHandler } from "./middleware/reqLogger.js";
import cookieParser from "cookie-parser";
import routes from "./routes/user.route.js";
import {
  disconnectConsumer,
  startUserServiceConsumer,
} from "./kafka/consumer/consumer.js";
import { logger } from "./utils/logger.js";
import RedisClient from "./config/redis.js";
import {
  connectKafkaProducer,
  disconnectKafkaProducer,
} from "./kafka/producer/producer.js";
import { config } from "./config/config.js";

const app = express();

app.use(corsHandler);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet({}));
app.use(reqLogHandler);

app.get("/health", (req: Request, res: Response) => {
  return res.status(200).json({ message: "User Service is Healthy" });
});

app.use(routes);

app.use(errorHandler);

async function startServer() {
  try {
    RedisClient.getInstance();
    await connectKafkaProducer();
    await startUserServiceConsumer();

    app.listen(config.PORT, () =>
      logger.info(`User Servcie running on port ${config.PORT}`),
    );
  } catch (error) {
    logger.error("Error: " + error);
    await disconnectConsumer();
    await disconnectKafkaProducer();
    process.exit(1);
  }
}

startServer();
