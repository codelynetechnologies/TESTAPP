import { StatusCodes } from "http-status-codes";
import { loginAdmin } from "../services/authService.js";

export async function login(req, res) {
  const { email, password } = req.body;
  const data = await loginAdmin(email, password);
  res.status(StatusCodes.OK).json(data);
}
