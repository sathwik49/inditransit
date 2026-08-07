import "dotenv/config";
import express, { Request, Response } from "express";
import errorHandler from "./middleware/errorHandler.js";
import { corsHandler } from "./middleware/corsHandler.js";
import helmet from "helmet";
import { reqLogHandler } from "./middleware/reqLogger.js";
import cookieParser from "cookie-parser";
import { logger } from "./utils/logger.js";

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

app.use(errorHandler);
