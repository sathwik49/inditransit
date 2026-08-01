import z from "zod";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { Request, Response } from "express";
import {
  addTrainDetailsService,
  updateTrainDetailsService,
  deleteTrainDetailsService,
} from "../../services/admin/train.service.js";
import { BadRequestError } from "../../utils/error.js";
import { buildResponse } from "../../utils/index.js";
import {
  addTrainSchema,
  updateTrainSchema,
} from "../../validations/train.validation.js";

export const addTrainDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const validation = addTrainSchema.safeParse(req.body);

    if (!validation.success) {
      throw validation.error;
    }
    await addTrainDetailsService(validation.data);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Added Train Details",
        details: null,
        code: null,
      }),
    );
  },
);

export const updateTrainDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new BadRequestError("Train No. required");
    }

    const validation = updateTrainSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }
    await updateTrainDetailsService(validation.data, trainNo);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Updated Train Details",
        details: null,
        code: null,
      }),
    );
  },
);

export const deleteTrainDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const trainNo = req.params.trainNo;
    if (!trainNo || typeof trainNo !== "string") {
      throw new BadRequestError("Train No. required");
    }
    await deleteTrainDetailsService(trainNo);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Deleted Train Details",
        details: null,
        code: null,
      }),
    );
  },
);
