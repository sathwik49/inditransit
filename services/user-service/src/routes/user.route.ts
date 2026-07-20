import { Router } from "express";
import {
  addUserPassengersController,
  createUserProfileController,
  deletePassengerController,
  getUserProfileController,
  updatePassengerDetailsController,
  updateUserProfileController,
} from "../controllers/user.controller.js";
import { verifyAuth } from "../middleware/verifyAuth.js";

const userRouter = Router();

userRouter.get("/profile", verifyAuth, getUserProfileController);
userRouter.post("/profile", verifyAuth, createUserProfileController);
userRouter.put("/profile", verifyAuth, updateUserProfileController);

userRouter.post("/passengers", verifyAuth, addUserPassengersController);
userRouter.put(
  "/passengers/:passengerId",
  verifyAuth,
  updatePassengerDetailsController,
);
// userRouter.delete("/passengers");
userRouter.delete(
  "/passengers/:passengerId",
  verifyAuth,
  deletePassengerController,
);

export default userRouter;
