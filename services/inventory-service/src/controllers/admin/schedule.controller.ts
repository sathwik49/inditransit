import z from "zod";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import {
  addScheduleService,
  updateScheduleService,
  cancelScheduleService,
} from "../../services/admin/schedule.service.js";
import { buildResponse } from "../../utils/index.js";
import {
  addScheduleSchema,
  updateScheduleSchema,
} from "../../validations/schedule.validation.js";
import { ValidationError } from "../../utils/error.js";

export const addScheduleController = asyncHandler(async (req, res) => {
  const trainNo = req.params.trainNo;
  if (!trainNo || typeof trainNo !== "string") {
    throw new ValidationError("Train No required");
  }

  const validation = addScheduleSchema.safeParse(req.body);

  if (!validation.success) throw validation.error;

  await addScheduleService(trainNo, validation.data);

  return res.status(200).json(
    buildResponse({
      success: true,
      message: "Schedule Added",
      details: null,
      code: null,
    }),
  );
});

export const updateScheduleController = asyncHandler(async (req, res) => {
  const trainNo = req.params.trainNo;
  if (!trainNo || typeof trainNo !== "string") {
    throw new ValidationError("Train No required");
  }

  const scheduleId = req.params.scheduleId;
  if (!scheduleId || typeof scheduleId !== "string") {
    throw new ValidationError("Train No required");
  }

  const validation = updateScheduleSchema.safeParse(req.body);

  if (!validation.success) throw validation.error;

  await updateScheduleService(trainNo, scheduleId, validation.data);

  return res.status(200).json(
    buildResponse({
      success: true,
      message: "Schedule Updated",
      details: null,
      code: null,
    }),
  );
});

export const cancelScheduleController = asyncHandler(async (req, res) => {
  const trainNo = req.params.trainNo;
  if (!trainNo || typeof trainNo !== "string") {
    throw new ValidationError("Train No required");
  }

  const scheduleId = req.params.scheduleId;
  if (!scheduleId || typeof scheduleId !== "string") {
    throw new ValidationError("Train No required");
  }

  await cancelScheduleService(trainNo, scheduleId);

  return res.status(200).json(
    buildResponse({
      success: true,
      message: "Schedule Cancelled",
      details: null,
      code: null,
    }),
  );
});
