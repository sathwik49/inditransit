import { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { BadRequestError } from "../utils/error.js";
import { getSeatAvailabilityService } from "../services/schedule.service.js";
import { seatAvailabilityCheckSchema } from "../validations/schedule.validation.js";
import { buildResponse } from "../utils/index.js";

export const getSeatAvailabilityController = asyncHandler(
  async (req: Request, res: Response) => {
    const scheduleId = req.params.scheduleId;
    if (!scheduleId) {
      throw new BadRequestError("Schedule Id is required");
    }
    const validation = seatAvailabilityCheckSchema.safeParse(req.body);
    if (!validation.success) {
      throw validation.error;
    }
    const availableSeatsByCoach = await getSeatAvailabilityService(
      scheduleId as string,
      validation.data.fromStopNumber,
      validation.data.toStopNumber,
    );

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Fetched Available Seats by Coach",
        details: availableSeatsByCoach,
        code: null,
      }),
    );
  },
);
