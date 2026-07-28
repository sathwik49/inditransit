import { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { BadRequestError, ValidationError } from "../utils/error.js";
import { buildResponse, proxyRequest } from "../utils/index.js";
import {
  addStationSchema,
  updateStationSchema,
} from "../validations/station.validation.js";
import { config } from "../config/config.js";

export const addStationDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const validation = addStationSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }

    const response = await proxyRequest({
      method: "POST",
      url: `${config.INVENTORY_SERVICE_URL}/stations`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Added Station Details",
        details: null,
        code: null,
      }),
    );
  },
);

export const updateStationDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const code = req.params.code;
    if (!code || typeof code !== "string") {
      throw new ValidationError("Station code required");
    }

    const validation = updateStationSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }

    const response = await proxyRequest({
      method: "PUT",
      url: `${config.INVENTORY_SERVICE_URL}/stations/${code}`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Updated Station Details",
        details: null,
        code: null,
      }),
    );
  },
);

export const deleteStationDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const code = req.params.code;

    if (!code || typeof code !== "string") {
      throw new BadRequestError("Missing Station Code");
    }

    const response = await proxyRequest({
      method: "PUT",
      url: `${config.INVENTORY_SERVICE_URL}/stations/${code}/deactivate`,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Deleted Station Details",
        details: null,
        code: null,
      }),
    );
  },
);
