import { Router } from "express";
import { recognizeFaceHandler, registerFaceHandler } from "../controllers/faceController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { isPositiveInteger } from "../utils/validators.js";

const router = Router();
router.use(requireAuth);

router.post(
  "/register",
  validateRequest({
    body: (body) => {
      if (!isPositiveInteger(body.employeeId)) return "employeeId must be a positive integer.";
      if (typeof body.imageBase64 !== "string" || body.imageBase64.length < 50) {
        return "imageBase64 is required.";
      }
      return null;
    }
  }),
  registerFaceHandler
);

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
