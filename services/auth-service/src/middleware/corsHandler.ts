import cors from "cors";
import { NextFunction, Request, Response } from "express";
import { config } from "../config/config.js";

export const corsHandler = cors({
  origin(requestOrigin, callback) {
    if (!requestOrigin) {
      callback(null, true);
      return;
    }
    if (config.ALLOWED_ORIGINS.split(",").includes(requestOrigin)) {
      callback(null, true);
      return;
    }
    callback(new Error("Not Allowed"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "OPTIONS", "DELETE"],
});
