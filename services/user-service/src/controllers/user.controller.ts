import { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getUserProfileService } from "../services/user.service.js";
import { buildResponse } from "../utils/index.js";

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
