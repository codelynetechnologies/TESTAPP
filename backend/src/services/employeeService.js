import { StatusCodes } from "http-status-codes";
import { db } from "../config/db.js";
import ApiError from "../utils/ApiError.js";

export async function createEmployee(payload) {
  const insertQuery = `
    INSERT INTO employees(name, email, employee_code, department, is_active)
    VALUES ($1, $2, $3, $4, COALESCE($5, TRUE))
    RETURNING id, name, email, employee_code AS "employeeCode", department, is_active AS "isActive", created_at AS "createdAt"
  `;

  try {
    const { rows } = await db.query(insertQuery, [
      payload.name.trim(),
      payload.email?.trim() || null,
      payload.employeeCode?.trim() || null,
      payload.department?.trim() || null,
      payload.isActive
    ]);
    return rows[0];
  } catch (error) {
    if (error.code === "23505") {
      throw new ApiError(StatusCodes.CONFLICT, "Employee with same email or employee code already exists.");
    }
    throw error;
  }
}

export async function listEmployees() {
  const query = `
    SELECT 
      e.id,
      e.name,
      e.email,
      e.employee_code AS "employeeCode",
      e.department,
      e.is_active AS "isActive",
      e.created_at AS "createdAt",
      CASE WHEN ef.employee_id IS NOT NULL THEN TRUE ELSE FALSE END AS "hasFaceData"
    FROM employees e
    LEFT JOIN employee_faces ef ON ef.employee_id = e.id
    ORDER BY e.created_at DESC
  `;
  const { rows } = await db.query(query);
  return rows;
}

export async function getEmployeeById(employeeId) {
  const query = `
    SELECT 
      e.id,
      e.name,
      e.email,
      e.employee_code AS "employeeCode",
      e.department,
      e.is_active AS "isActive",
      e.created_at AS "createdAt",
      e.updated_at AS "updatedAt",
      CASE WHEN ef.employee_id IS NOT NULL THEN TRUE ELSE FALSE END AS "hasFaceData"
    FROM employees e
    LEFT JOIN employee_faces ef ON ef.employee_id = e.id
    WHERE e.id = $1
    LIMIT 1
  `;
  const { rows } = await db.query(query, [employeeId]);
  if (!rows[0]) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Employee not found.");
  }
  return rows[0];
}

export async function updateEmployee(employeeId, payload) {
  const query = `
    UPDATE employees
    SET
      name = COALESCE($2, name),
      email = COALESCE($3, email),
      employee_code = COALESCE($4, employee_code),
      department = COALESCE($5, department),
      is_active = COALESCE($6, is_active),
      updated_at = NOW()
    WHERE id = $1
    RETURNING id, name, email, employee_code AS "employeeCode", department, is_active AS "isActive", updated_at AS "updatedAt"
  `;
  try {
    const { rows } = await db.query(query, [
      employeeId,
      payload.name?.trim(),
      payload.email?.trim(),
      payload.employeeCode?.trim(),
      payload.department?.trim(),
      payload.isActive
    ]);
    if (!rows[0]) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Employee not found.");
    }
    return rows[0];
  } catch (error) {
    if (error.code === "23505") {
      throw new ApiError(StatusCodes.CONFLICT, "Employee with same email or employee code already exists.");
    }
    throw error;
  }
}

export async function deleteEmployee(employeeId) {
  const { rowCount } = await db.query("DELETE FROM employees WHERE id = $1", [employeeId]);
  if (!rowCount) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Employee not found.");
  }
  return { deleted: true };
}
