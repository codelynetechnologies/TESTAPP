import { Router } from "express";
import {
  getDashboardStatsHandler,
  getTodayAttendanceHandler,
  markAttendanceHandler
} from "../controllers/attendanceController.js";
import { recognizeFaceHandler } from "../controllers/faceController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { isNonEmptyString, isPositiveInteger } from "../utils/validators.js";

const router = Router();
router.use(requireAuth);

router.post(
  "/mark",
  validateRequest({
    body: (body) => {
      if (!isPositiveInteger(body.employeeId)) return "employeeId must be a positive integer.";
      if (body.source !== undefined && !isNonEmptyString(body.source)) return "source must be a non-empty string.";
      return null;
    }
  }),
  markAttendanceHandler
);

router.get("/today", getTodayAttendanceHandler);
router.get("/stats", getDashboardStatsHandler);
router.post(
  "/recognize",
  validateRequest({
    body: (body) => {
      if (typeof body.imageBase64 !== "string" || body.imageBase64.length < 50) {
        return "imageBase64 is required.";
      }
      return null;
    }
  }),
  recognizeFaceHandler
);

export default router;
