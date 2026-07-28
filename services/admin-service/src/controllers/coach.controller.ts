import { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { BadRequestError } from "../utils/error.js";
import { buildResponse, proxyRequest } from "../utils/index.js";
import {
  addCoachSchema,
  addSeatLayoutSchema,
  updateCoachSchema,
  updateSeatLayoutSchema,
} from "../validations/coach.validation.js";
import { config } from "../config/config.js";

export const addTrainCoachDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new BadRequestError("Train No. required");
    }

    const validation = addCoachSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }

    const response = await proxyRequest({
      method: "POST",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}/coaches`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Added Coach Details for Train",
        details: null,
        code: null,
      }),
    );
  },
);

export const updateTrainCoachDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new BadRequestError("Train No. required");
    }

    const coachId = req.params.coachId;
    if (!coachId || typeof coachId !== "string") {
      throw new BadRequestError("Coach Id is required");
    }

    const validation = updateCoachSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }

    const response = await proxyRequest({
      method: "PUT",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}/coaches/${coachId}`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Updated Coach Details for Train",
        details: null,
        code: null,
      }),
    );
  },
);

export const deleteTrainCoachDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new BadRequestError("Train No. required");
    }
    const coachId = req.params.coachId;
    if (!coachId || typeof coachId !== "string") {
      throw new BadRequestError("Coach Id is required");
    }

    const response = await proxyRequest({
      method: "DELETE",
      url: `${config.INVENTORY_SERVICE_URL}/trains/${trainNo}/coaches/${coachId}`,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Deleted Coach Details for Train",
        details: null,
        code: null,
      }),
    );
  },
);

export const addCoachSeatLayoutController = asyncHandler(
  async (req: Request, res: Response) => {
    const coachId = req.params.coachId;
    if (!coachId || typeof coachId !== "string") {
      throw new BadRequestError("Coach Id is required");
    }

    const validation = addSeatLayoutSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }

    const response = await proxyRequest({
      method: "POST",
      url: `${config.INVENTORY_SERVICE_URL}/coaches/${coachId}/seat-layout`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Seat Layout Added",
        details: null,
        code: null,
      }),
    );
  },
);

export const updateCoachSeatLayoutController = asyncHandler(
  async (req: Request, res: Response) => {
    const coachId = req.params.coachId;
    if (!coachId || typeof coachId !== "string") {
      throw new BadRequestError("Coach Id is required");
    }

    const seatId = req.params.seatId;
    if (!seatId || typeof seatId !== "string") {
      throw new BadRequestError("Seat Id required");
    }

    const validation = updateSeatLayoutSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }

    const response = await proxyRequest({
      method: "PUT",
      url: `${config.INVENTORY_SERVICE_URL}/coaches/${coachId}/seat-layout/${seatId}`,
      data: validation.data,
    });

    return res.status(200).json(
      buildResponse({
        success: true,
        message: response.message || "Seat Layout Updated",
        details: null,
        code: null,
      }),
    );
  },
);
