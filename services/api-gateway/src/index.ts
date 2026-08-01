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
import { notFoundRouteHandler } from "./middleware/notFound.js";
import { gatewayRouter } from "./routes/index.js";

const app = express();

app.use(corsHandler);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet({}));
app.use(reqLogHandler);

app.use(`${config.BASE_PATH}`, gatewayRouter);

app.use(notFoundRouteHandler);
app.use(errorHandler);

async function startServer() {
  try {
    RedisClient.getInstance();

    app.listen(config.PORT, () =>
      logger.info(`Api Gateway is running on port ${config.PORT}`),
    );
  } catch (error) {
    logger.error("Error: " + error);
    process.exit(1);
  }
}

startServer();
