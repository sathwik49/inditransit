import { Router } from "express";
import adminRouter from "./admin.route.js";

const router = Router();

router.use("/internal/admin", adminRouter);

router.get("/schedules/:scheduleId/availability");

export default router;
