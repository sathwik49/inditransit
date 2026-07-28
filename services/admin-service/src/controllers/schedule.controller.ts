import { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { buildResponse, proxyRequest } from "../utils/index.js";
import {
  addScheduleSchema,
  updateScheduleSchema,
} from "../validations/schedule.validation.js";
import { ValidationError } from "../utils/error.js";
import { config } from "../config/config.js";

export const addScheduleController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new ValidationError("Train No required");
    }

    const validation = addScheduleSchema.safeParse(req.body);
    if (!validation.success) throw validation.error;

    const response = await proxyRequest({
      method: "POST",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}/schedules`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Schedule Added",
        details: null,
        code: null,
      }),
    );
  },
);

export const updateScheduleController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new ValidationError("Train No required");
    }

    const scheduleId = req.params.scheduleId;
    if (!scheduleId || typeof scheduleId !== "string") {
      throw new ValidationError("Schedule ID required");
    }

    const validation = updateScheduleSchema.safeParse(req.body);
    if (!validation.success) throw validation.error;

    const response = await proxyRequest({
      method: "PUT",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}/schedules/${scheduleId}`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Schedule Updated",
        details: null,
        code: null,
      }),
    );
  },
);

export const cancelScheduleController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new ValidationError("Train No required");
    }

    const scheduleId = req.params.scheduleId;
    if (!scheduleId || typeof scheduleId !== "string") {
      throw new ValidationError("Schedule ID required");
    }

    const response = await proxyRequest({
      method: "PUT",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}/schedules/${scheduleId}/cancel`,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Schedule Cancelled",
        details: null,
        code: null,
      }),
    );
  },
);
