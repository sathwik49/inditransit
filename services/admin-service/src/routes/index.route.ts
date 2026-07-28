import { Router } from "express";
import {
  addTrainCoachDetailsController,
  updateTrainCoachDetailsController,
  deleteTrainCoachDetailsController,
  addCoachSeatLayoutController,
  updateCoachSeatLayoutController,
} from "../controllers/coach.controller.js";
import {
  addScheduleController,
  updateScheduleController,
  cancelScheduleController,
} from "../controllers/schedule.controller.js";
import {
  addStationDetailsController,
  updateStationDetailsController,
  deleteStationDetailsController,
} from "../controllers/station.controller.js";
import {
  addTrainDetailsController,
  updateTrainDetailsController,
  deleteTrainDetailsController,
} from "../controllers/train.controller.js";
import {
  addRouteController,
  updateRouteController,
  deleteRouteController,
} from "../controllers/routes.controller.js";

const router = Router();

// Train Details
router.post("/trains", addTrainDetailsController);
router.put("/trains/:trainNo", updateTrainDetailsController);
router.put("/trains/:trainNo/deactivate", deleteTrainDetailsController);

// Routes
router.post("/trains/:trainNo/route", addRouteController);
router.put("/trains/:trainNo/route/:routeId", updateRouteController);
router.delete("/trains/:trainNo/route/:routeId", deleteRouteController);

// Coaches and Seat Layout
router.post("/trains/:trainNo/coaches", addTrainCoachDetailsController);
router.put(
  "/trains/:trainNo/coaches/:coachId",
  updateTrainCoachDetailsController,
);
router.delete(
  "/trains/:trainNo/coaches/:coachId",
  deleteTrainCoachDetailsController,
);

router.post("/coaches/:coachId/seat-layout", addCoachSeatLayoutController);
router.put(
  "/coaches/:coachId/seat-layout/:seatId",
  updateCoachSeatLayoutController,
);

// Stations
router.post("/stations", addStationDetailsController);
router.put("/stations/:code", updateStationDetailsController);
router.put("/stations/:code/deactivate", deleteStationDetailsController);

// Schedules
router.post("/trains/:trainNo/schedules", addScheduleController);
router.put("/trains/:trainNo/schedules/:scheduleId", updateScheduleController);
router.put(
  "/trains/:trainNo/schedules/:scheduleId/cancel",
  cancelScheduleController,
);

export default router;
