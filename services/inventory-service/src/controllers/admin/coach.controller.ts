import z from "zod";
import { Request, Response } from "express";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { BadRequestError } from "../../utils/error.js";
import { buildResponse } from "../../utils/index.js";
import {
  addCoachSchema,
  addSeatLayoutSchema,
  updateCoachSchema,
  updateSeatLayoutSchema,
} from "../../validations/coach.validation.js";
import {
  addTrainCoachDetailsService,
  updateTrainCoachDetailsService,
  deleteTrainCoachDetailsService,
  addCoachSeatLayoutService,
  updateCoachSeatLayoutService,
} from "../../services/admin/coach.service.js";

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

    await addTrainCoachDetailsService(validation.data, trainNo);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Added Coach Details for Train",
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

    await updateTrainCoachDetailsService(validation.data, trainNo, coachId);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Updated Coach Details for Train",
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

    await deleteTrainCoachDetailsService(trainNo, coachId);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Deleted Coach Details for Train",
        details: null,
        code: null,
      }),
    );
  },
);

export const addCoachSeatLayoutController = asyncHandler(async (req, res) => {
  const coachId = req.params.coachId;
  if (!coachId || typeof coachId !== "string") {
    throw new BadRequestError("Coach Id is required");
  }

  const validation = addSeatLayoutSchema.safeParse(req.body);

  if (!validation.success) {
    throw validation.error;
  }

  await addCoachSeatLayoutService(validation.data, coachId);

  return res.status(200).json(
    buildResponse({
      success: true,
      message: "Seat Layout Added",
      details: null,
      code: null,
    }),
  );
});

export const updateCoachSeatLayoutController = asyncHandler(
  async (req, res) => {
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

    await updateCoachSeatLayoutService(validation.data, coachId, seatId);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Seat Layout Updated",
        details: null,
        code: null,
      }),
    );
  },
);
