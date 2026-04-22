import { StatusCodes } from "http-status-codes";
import { recognizeFaceAndMarkAttendance, registerEmployeeFace } from "../services/faceService.js";

export async function registerFaceHandler(req, res) {
  const { employeeId, imageBase64 } = req.body;
  const result = await registerEmployeeFace(employeeId, imageBase64);
  res.status(StatusCodes.CREATED).json(result);
}

export async function recognizeFaceHandler(req, res) {
  const { imageBase64 } = req.body;
  const result = await recognizeFaceAndMarkAttendance(imageBase64);
  res.status(StatusCodes.OK).json(result);
}
