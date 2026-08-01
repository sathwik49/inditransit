import { Router } from "express";
import {
  addTrainCoachDetailsController,
  updateTrainCoachDetailsController,
  deleteTrainCoachDetailsController,
  addCoachSeatLayoutController,
  updateCoachSeatLayoutController,
} from "../controllers/admin/coach.controller.js";
import {
  addScheduleController,
  updateScheduleController,
  cancelScheduleController,
} from "../controllers/admin/schedule.controller.js";
import {
  addStationDetailsController,
  updateStationDetailsController,
  deleteStationDetailsController,
} from "../controllers/admin/station.controller.js";
import {
  addTrainDetailsController,
  updateTrainDetailsController,
  deleteTrainDetailsController,
} from "../controllers/admin/train.controller.js";
import {
  addRouteController,
  deleteRouteController,
  updateRouteController,
} from "../controllers/admin/routes.controller.js";

const adminRouter = Router();

// Train Details
adminRouter.post("/trains", addTrainDetailsController);
adminRouter.put("/trains/:trainNo", updateTrainDetailsController);
adminRouter.put("/trains/:trainNo/deactivate", deleteTrainDetailsController);

// Stations
adminRouter.post("/stations", addStationDetailsController);
adminRouter.put("/stations/:code", updateStationDetailsController);
adminRouter.put("/stations/:code/deactivate", deleteStationDetailsController);

// Routes
adminRouter.post("/trains/:trainNo/route", addRouteController);
adminRouter.put("/trains/:trainNo/route/:routeId", updateRouteController);
adminRouter.delete("/trains/:trainNo/route/:routeId", deleteRouteController);

// Coaches and Seat Layout
adminRouter.post("/trains/:trainNo/coaches", addTrainCoachDetailsController);
adminRouter.put(
  "/trains/:trainNo/coaches/:coachId",
  updateTrainCoachDetailsController,
);
adminRouter.delete(
  "/trains/:trainNo/coaches/:coachId",
  deleteTrainCoachDetailsController,
);

adminRouter.post("/coaches/:coachId/seat-layout", addCoachSeatLayoutController);
adminRouter.put(
  "/coaches/:coachId/seat-layout/:seatId",
  updateCoachSeatLayoutController,
);

// Schedules
adminRouter.post("/trains/:trainNo/schedules", addScheduleController);
adminRouter.put(
  "/trains/:trainNo/schedules/:scheduleId",
  updateScheduleController,
);
adminRouter.put(
  "/trains/:trainNo/schedules/:scheduleId/cancel",
  cancelScheduleController,
);

export default adminRouter;
