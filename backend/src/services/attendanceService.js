import { StatusCodes } from "http-status-codes";
import { db } from "../config/db.js";
import ApiError from "../utils/ApiError.js";

async function ensureEmployeeExists(employeeId) {
  const { rows } = await db.query("SELECT id, name FROM employees WHERE id = $1 AND is_active = TRUE LIMIT 1", [
    employeeId
  ]);
  if (!rows[0]) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Employee not found or inactive.");
  }
  return rows[0];
}

export async function markAttendance(employeeId, source = "face-recognition") {
  const employee = await ensureEmployeeExists(employeeId);

  const query = `
    INSERT INTO attendance(employee_id, attendance_date, check_in_time, status, source)
    VALUES($1, CURRENT_DATE, NOW(), 'present', $2)
    ON CONFLICT (employee_id, attendance_date)
    DO UPDATE SET check_in_time = EXCLUDED.check_in_time, source = EXCLUDED.source
    RETURNING id, employee_id AS "employeeId", attendance_date AS "attendanceDate", check_in_time AS "checkInTime", source
  `;
  const { rows } = await db.query(query, [employeeId, source]);

  return {
    ...rows[0],
    employeeName: employee.name
  };
}

export async function getTodayAttendance() {
  const query = `
    SELECT 
      a.id,
      a.employee_id AS "employeeId",
      e.name AS "employeeName",
      e.employee_code AS "employeeCode",
      a.attendance_date AS "attendanceDate",
      a.check_in_time AS "checkInTime",
      a.source
    FROM attendance a
    INNER JOIN employees e ON e.id = a.employee_id
    WHERE a.attendance_date = CURRENT_DATE
    ORDER BY a.check_in_time DESC
  `;
  const { rows } = await db.query(query);
  return rows;
}

export async function getTodayStats() {
  const statsQuery = `
    SELECT
      (SELECT COUNT(*)::INT FROM employees WHERE is_active = TRUE) AS "totalEmployees",
      (SELECT COUNT(*)::INT FROM attendance WHERE attendance_date = CURRENT_DATE) AS "presentToday"
  `;
  const { rows } = await db.query(statsQuery);
  const totalEmployees = rows[0]?.totalEmployees || 0;
  const presentToday = rows[0]?.presentToday || 0;
  return {
    totalEmployees,
    presentToday,
    absentToday: Math.max(totalEmployees - presentToday, 0)
  };
}
