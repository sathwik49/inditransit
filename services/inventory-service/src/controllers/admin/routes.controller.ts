import z from "zod";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import {
  addRouteService,
  updateRouteService,
  deleteRouteService,
} from "../../services/admin/routes.servcie.js";
import { BadRequestError } from "../../utils/error.js";
import { buildResponse } from "../../utils/index.js";
import {
  addRouteSchema,
  updateRouteSchema,
} from "../../validations/routes.validation.js";

export const addRouteController = asyncHandler(async (req, res) => {
  const trainNo = req.params.trainNo;
  if (!trainNo || typeof trainNo !== "string")
    throw new BadRequestError("Train No required");

  const validation = addRouteSchema.safeParse(req.body);

  if (!validation.success) throw validation.error;

  await addRouteService(trainNo, validation.data);

  return res.status(200).json(
    buildResponse({
      success: true,
      message: "Route Added",
      details: null,
      code: null,
    }),
  );
});

export const updateRouteController = asyncHandler(async (req, res) => {
  const trainNo = req.params.trainNo;
  if (!trainNo || typeof trainNo !== "string")
    throw new BadRequestError("Train No required");

  const routeId = req.params.routeId;
  if (!trainNo || typeof routeId !== "string")
    throw new BadRequestError("Route ID required");

  const validation = updateRouteSchema.safeParse(req.body);

  if (!validation.success) throw validation.error;

  await updateRouteService(trainNo, routeId, validation.data);

  return res.status(200).json(
    buildResponse({
      success: true,
      message: "Route Updated",
      details: null,
      code: null,
    }),
  );
});

export const deleteRouteController = asyncHandler(async (req, res) => {
  const trainNo = req.params.trainNo;
  if (!trainNo || typeof trainNo !== "string")
    throw new BadRequestError("Train No required");

  const routeId = req.params.routeId;
  if (!trainNo || typeof routeId !== "string")
    throw new BadRequestError("Route ID required");

  await deleteRouteService(trainNo, routeId);

  return res.status(200).json(
    buildResponse({
      success: true,
      message: "Route Deleted",
      details: null,
      code: null,
    }),
  );
});
