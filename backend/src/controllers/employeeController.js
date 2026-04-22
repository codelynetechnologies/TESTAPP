import { StatusCodes } from "http-status-codes";
import {
  createEmployee,
  deleteEmployee,
  getEmployeeById,
  listEmployees,
  updateEmployee
} from "../services/employeeService.js";

export async function createEmployeeHandler(req, res) {
  const employee = await createEmployee(req.body);
  res.status(StatusCodes.CREATED).json(employee);
}

export async function listEmployeesHandler(_req, res) {
  const employees = await listEmployees();
  res.status(StatusCodes.OK).json({ employees });
}

export async function getEmployeeByIdHandler(req, res) {
  const employee = await getEmployeeById(Number(req.params.id));
  res.status(StatusCodes.OK).json(employee);
}

export async function updateEmployeeHandler(req, res) {
  const employee = await updateEmployee(Number(req.params.id), req.body);
  res.status(StatusCodes.OK).json(employee);
}

export async function deleteEmployeeHandler(req, res) {
  const result = await deleteEmployee(Number(req.params.id));
  res.status(StatusCodes.OK).json(result);
}
