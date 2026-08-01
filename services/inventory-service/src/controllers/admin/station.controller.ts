import z from "zod";
import { Request, Response } from "express";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { BadRequestError, ValidationError } from "../../utils/error.js";
import { buildResponse } from "../../utils/index.js";
import {
  addStationSchema,
  updateStationSchema,
} from "../../validations/station.validation.js";
import {
  addStationService,
  updateStationService,
  deleteStationService,
} from "../../services/admin/station.servcie.js";

export const addStationDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const validation = addStationSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }

    await addStationService(validation.data);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Added Station Details",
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

    await updateStationService(validation.data, code);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Updated Station Details",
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

    await deleteStationService(code);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Deleted Station Details",
        details: null,
        code: null,
      }),
    );
  },
);
