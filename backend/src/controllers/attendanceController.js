import { StatusCodes } from "http-status-codes";
import { getTodayAttendance, getTodayStats, markAttendance } from "../services/attendanceService.js";

export async function markAttendanceHandler(req, res) {
  const { employeeId, source } = req.body;
  const attendance = await markAttendance(employeeId, source);
  res.status(StatusCodes.CREATED).json(attendance);
}

export async function getTodayAttendanceHandler(_req, res) {
  const attendance = await getTodayAttendance();
  res.status(StatusCodes.OK).json({ attendance });
}

export async function getDashboardStatsHandler(_req, res) {
  const stats = await getTodayStats();
  res.status(StatusCodes.OK).json(stats);
}
