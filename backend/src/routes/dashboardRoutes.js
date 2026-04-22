import { Router } from "express";
import { getDashboardStatsHandler } from "../controllers/attendanceController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";

const router = Router();
router.use(requireAuth);

router.get("/stats", getDashboardStatsHandler);

export default router;
