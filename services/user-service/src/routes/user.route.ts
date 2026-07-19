import { Router } from "express";
import { getUserProfileController } from "../controllers/user.controller.js";
import { verifyAuth } from "../middleware/verifyAuth.js";

const userRouter = Router();

userRouter.get("/profile", verifyAuth, getUserProfileController);
// userRouter.put("/profile", verifyAuth);

// userRouter.post("/passengers", verifyAuth);
// userRouter.put("/passengers/:passengerId", verifyAuth);
// userRouter.delete("/passengers");
// userRouter.delete("/passengers/:passengerId", verifyAuth);

// userRouter.put("/preferences/:id", verifyAuth);
// userRouter.delete("/preferences/:id", verifyAuth);

export default userRouter;
