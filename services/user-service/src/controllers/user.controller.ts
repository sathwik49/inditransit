import { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import {
  addUserPassengersService,
  createUserProfileService,
  deletePassengerService,
  getUserProfileService,
  updatePassengerDetailsService,
  updateUserProfileService,
} from "../services/user.service.js";
import { buildResponse } from "../utils/index.js";
import { z } from "zod";
import {
  createPassengerSchema,
  createUserProfileSchema,
  updatePassengerSchema,
  updateUserProfileSchema,
} from "../validations/user.validation.js";
import { ValidationError } from "../utils/error.js";

export const getUserProfileController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.userData.id;
    const userDetails = await getUserProfileService(userId);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Fetched User profile successfully",
        details: userDetails,
        code: null,
      }),
    );
  },
);

export const createUserProfileController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.userData.id;
    const validation = z.safeParse(createUserProfileSchema, req.body);
    if (!validation.success) {
      throw validation.error;
    }

    const onboardingStatus = await createUserProfileService(
      validation.data,
      userId,
    );

    if (onboardingStatus.status === "ALREADY_COMPLETED") {
      return res.status(200).json(
        buildResponse({
          success: true,
          message: "Onboarding already done",
          details: null,
          code: null,
        }),
      );
    }

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Onboarding successfull",
        details: null,
        code: null,
      }),
    );
  },
);

export const updateUserProfileController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.userData.id;
    const validation = z.safeParse(updateUserProfileSchema, req.body);
    if (!validation.success) {
      throw validation.error;
    }

    await updateUserProfileService(validation.data, userId);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Profile Updated",
        details: null,
        code: null,
      }),
    );
  },
);

export const addUserPassengersController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.userData.id;
    const validation = z.safeParse(createPassengerSchema, req.body);
    if (!validation.success) {
      throw validation.error;
    }
    await addUserPassengersService(validation.data, userId);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Added Passengers",
        details: null,
        code: null,
      }),
    );
  },
);

export const updatePassengerDetailsController = asyncHandler(
  async (req: Request, res: Response) => {
    const passengerId = req.params.passengerId as string;
    if (!passengerId) {
      throw new ValidationError("No Passenger Id");
    }
    const validation = z.safeParse(updatePassengerSchema, req.body);
    if (!validation.success) {
      throw validation.error;
    }
    await updatePassengerDetailsService(passengerId, validation.data);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Updated Passenger details",
        details: null,
        code: null,
      }),
    );
  },
);

export const deleteMultiplePassengersController = asyncHandler(
  async (req: Request, res: Response) => {},
);

export const deletePassengerController = asyncHandler(
  async (req: Request, res: Response) => {
    const passengerId = req.params.passengerId as string;
    if (!passengerId) {
      throw new ValidationError("No Passenger Id");
    }
    await deletePassengerService(passengerId);

    return res.status(200).json(
      buildResponse({
        success: true,
        message: "Passenger Details Deleted",
        details: null,
        code: null,
      }),
    );
  },
);
