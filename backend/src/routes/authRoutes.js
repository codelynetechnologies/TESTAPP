import { Router } from "express";
import { login } from "../controllers/authController.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { isEmail, isNonEmptyString } from "../utils/validators.js";

const router = Router();

router.post(
  "/login",
  validateRequest({
    body: (body) => {
      if (!isEmail(body.email)) return "Valid email is required.";
      if (!isNonEmptyString(body.password)) return "Password is required.";
      return null;
    }
  }),
  login
);

export default router;
