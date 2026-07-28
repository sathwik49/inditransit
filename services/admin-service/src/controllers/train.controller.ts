import { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { BadRequestError } from "../utils/error.js";
import { buildResponse, proxyRequest } from "../utils/index.js";
import {
  addTrainSchema,
  updateTrainSchema,
} from "../validations/train.validation.js";
import { config } from "../config/config.js";

export const addTrainDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const validation = addTrainSchema.safeParse(req.body);

    if (!validation.success) {
      throw validation.error;
    }

    const response = await proxyRequest({
      method: "POST",
      url: `${config.INVENTORY_SERVICE_URL}/trains`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Added Train Details",
        details: response.details ?? null,
        code: null,
      }),
    );
  },
);

export const updateTrainDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const { trainNo } = req.params;
    if (!trainNo || typeof trainNo !== "string") {
      throw new BadRequestError("Train No. required");
    }

    const validation = updateTrainSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }

    const response = await proxyRequest({
      method: "PUT",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Updated Train Details",
        details: response.details ?? null,
        code: null,
      }),
    );
  },
);

export const deleteTrainDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const { trainNo } = req.params;
    if (!trainNo || typeof trainNo !== "string") {
      throw new BadRequestError("Train No. required");
    }

    const response = await proxyRequest({
      method: "PUT",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}/deactivate`,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Deleted Train Details",
        details: response.details ?? null,
        code: null,
      }),
    );
  },
);
