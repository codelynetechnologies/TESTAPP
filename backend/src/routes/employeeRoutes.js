import { Router } from "express";
import {
  createEmployeeHandler,
  deleteEmployeeHandler,
  getEmployeeByIdHandler,
  listEmployeesHandler,
  updateEmployeeHandler
} from "../controllers/employeeController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { isBooleanOrUndefined, isEmail, isNonEmptyString, isPositiveInteger } from "../utils/validators.js";

const router = Router();
router.use(requireAuth);

router.post(
  "/",
  validateRequest({
    body: (body) => {
      if (!isNonEmptyString(body.name)) return "Employee name is required.";
      if (body.email && !isEmail(body.email)) return "Email must be valid.";
      if (body.isActive !== undefined && !isBooleanOrUndefined(body.isActive)) return "isActive must be boolean.";
      return null;
    }
  }),
  createEmployeeHandler
);

router.get("/", listEmployeesHandler);

router.get(
  "/:id",
  validateRequest({
    params: (params) => (isPositiveInteger(Number(params.id)) ? null : "Employee id must be a positive integer.")
  }),
  getEmployeeByIdHandler
);

router.put(
  "/:id",
  validateRequest({
    params: (params) => (isPositiveInteger(Number(params.id)) ? null : "Employee id must be a positive integer."),
    body: (body) => {
      if (body.name !== undefined && !isNonEmptyString(body.name)) return "If provided, name cannot be empty.";
      if (body.email !== undefined && body.email !== null && !isEmail(body.email)) return "If provided, email must be valid.";
      if (body.isActive !== undefined && !isBooleanOrUndefined(body.isActive)) return "isActive must be boolean.";
      return null;
    }
  }),
  updateEmployeeHandler
);

router.delete(
  "/:id",
  validateRequest({
    params: (params) => (isPositiveInteger(Number(params.id)) ? null : "Employee id must be a positive integer.")
  }),
  deleteEmployeeHandler
);

export default router;
