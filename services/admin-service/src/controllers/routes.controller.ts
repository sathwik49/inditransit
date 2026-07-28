import { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { BadRequestError } from "../utils/error.js";
import { buildResponse, proxyRequest } from "../utils/index.js";
import {
  addRouteSchema,
  updateRouteSchema,
} from "../validations/routes.validation.js";
import { config } from "../config/config.js";

export const addRouteController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new BadRequestError("Train No required");
    }

    const validation = addRouteSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }

    const response = await proxyRequest({
      method: "POST",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}/route`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Route Added",
        details: null,
        code: null,
      }),
    );
  },
);

export const updateRouteController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new BadRequestError("Train No required");
    }

    const routeId = req.params.routeId;
    if (!routeId || typeof routeId !== "string") {
      throw new BadRequestError("Route ID required");
    }

    const validation = updateRouteSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }

    const response = await proxyRequest({
      method: "PUT",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}/route/${routeId}`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Route Updated",
        details: null,
        code: null,
      }),
    );
  },
);

export const deleteRouteController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new BadRequestError("Train No required");
    }

    const routeId = req.params.routeId;
    if (!routeId || typeof routeId !== "string") {
      throw new BadRequestError("Route ID required");
    }

    const response = await proxyRequest({
      method: "DELETE",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}/route/${routeId}`,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Route Deleted",
        details: null,
        code: null,
      }),
    );
  },
);
