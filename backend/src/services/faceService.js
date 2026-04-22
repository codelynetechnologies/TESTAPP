import { StatusCodes } from "http-status-codes";
import { db } from "../config/db.js";
import { env } from "../config/env.js";
import logger from "../config/logger.js";
import ApiError from "../utils/ApiError.js";
import { markAttendance } from "./attendanceService.js";

let embeddingStorageModePromise = null;

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function shouldRetryStatus(statusCode) {
  return statusCode === 429 || statusCode >= 500;
}

function getBackoffDelay(attemptNumber) {
  return env.faceServiceRetryDelayMs * Math.max(attemptNumber, 1);
}

async function readResponsePayload(response) {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  try {
    return await response.text();
  } catch {
    return null;
  }
}

async function postToFaceService(path, payload) {
  const maxAttempts = env.faceServiceMaxRetries + 1;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), env.faceServiceTimeoutMs);

    try {
      const response = await fetch(`${env.faceServiceUrl}${path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (response.ok) {
        return response.json();
      }

      const responsePayload = await readResponsePayload(response);
      const responseMessage =
        typeof responsePayload === "string"
          ? responsePayload
          : responsePayload?.detail || responsePayload?.message || response.statusText;

      if (!shouldRetryStatus(response.status)) {
        throw new ApiError(
          StatusCodes.BAD_REQUEST,
          `Face service rejected request: ${responseMessage || "Invalid payload."}`
        );
      }

      lastError = new Error(responseMessage || "Face service temporary failure.");
      logger.warn({
        message: "Face service request failed, retrying.",
        path,
        attempt,
        status: response.status
      });
    } catch (error) {
      clearTimeout(timeout);
      const isTimeout = error?.name === "AbortError";
      const isRetriableTransportError = isTimeout || error instanceof TypeError;

      if (!isRetriableTransportError && error instanceof ApiError) {
        throw error;
      }

      lastError = error;
      logger.warn({
        message: "Face service request error, retrying if attempts remain.",
        path,
        attempt,
        error: error.message
      });
    }

    if (attempt < maxAttempts) {
      await wait(getBackoffDelay(attempt));
    }
  }

  throw new ApiError(
    StatusCodes.BAD_GATEWAY,
    `Face service unavailable after retries: ${lastError?.message || "Unknown error"}`
  );
}

function parseEmbeddingValue(rawEmbedding) {
  if (Array.isArray(rawEmbedding)) {
    return rawEmbedding;
  }
  if (typeof rawEmbedding === "string") {
    const trimmed = rawEmbedding.trim();
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      return trimmed
        .slice(1, -1)
        .split(",")
        .map((value) => Number(value.trim()))
        .filter((value) => Number.isFinite(value));
    }
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      return trimmed
        .slice(1, -1)
        .split(",")
        .map((value) => Number(value.trim()))
        .filter((value) => Number.isFinite(value));
    }
  }
  return null;
}

async function resolveEmbeddingStorageMode() {
  if (!embeddingStorageModePromise) {
    embeddingStorageModePromise = (async () => {
      const query = `
        SELECT
          to_regclass('public.employee_faces') AS employee_faces_table,
          to_regclass('public.face_embeddings') AS face_embeddings_table
      `;
      const { rows } = await db.query(query);
      if (rows[0]?.employee_faces_table) return "employee_faces";
      if (rows[0]?.face_embeddings_table) return "face_embeddings";
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "No face embedding storage table found. Run database migrations first."
      );
    })();
  }
  return embeddingStorageModePromise;
}

async function extractEmbedding(imageBase64) {
  return postToFaceService("/api/face/extract", { image_base64: imageBase64 });
}

async function compareEmbeddings(probeEmbedding, candidateEmbeddings) {
  return postToFaceService("/api/face/compare", {
    probe_embedding: probeEmbedding,
    candidate_embeddings: candidateEmbeddings
  });
}

async function ensureEmployeeExists(employeeId) {
  const { rows } = await db.query("SELECT id FROM employees WHERE id = $1 AND is_active = TRUE LIMIT 1", [employeeId]);
  if (!rows[0]) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Employee not found or inactive.");
  }
}

export async function registerEmployeeFace(employeeId, imageBase64) {
  await ensureEmployeeExists(employeeId);

  const extractResult = await extractEmbedding(imageBase64);
  const embedding = extractResult.embedding;
  if (!Array.isArray(embedding) || embedding.length === 0) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Could not extract valid face embedding.");
  }

  const storageMode = await resolveEmbeddingStorageMode();

  if (storageMode === "employee_faces") {
    const query = `
      INSERT INTO employee_faces(employee_id, embedding, model_name, updated_at)
      VALUES ($1, $2::jsonb, COALESCE($3, 'insightface'), NOW())
      ON CONFLICT (employee_id)
      DO UPDATE SET embedding = EXCLUDED.embedding, model_name = EXCLUDED.model_name, updated_at = NOW()
      RETURNING employee_id AS "employeeId", model_name AS "modelName", updated_at AS "updatedAt"
    `;
    const { rows } = await db.query(query, [employeeId, JSON.stringify(embedding), extractResult.model_name]);
    return rows[0];
  }

  await db.query("BEGIN");
  try {
    await db.query(
      "UPDATE face_embeddings SET is_primary = FALSE, updated_at = NOW() WHERE employee_id = $1 AND is_primary = TRUE",
      [employeeId]
    );

    const insertQuery = `
      INSERT INTO face_embeddings(employee_id, embedding, model_name, quality_score, is_primary, updated_at)
      VALUES ($1, $2::float8[], COALESCE($3, 'insightface'), $4, TRUE, NOW())
      RETURNING employee_id AS "employeeId", model_name AS "modelName", updated_at AS "updatedAt"
    `;
    const { rows } = await db.query(insertQuery, [
      employeeId,
      embedding,
      extractResult.model_name,
      extractResult.confidence ?? null
    ]);
    await db.query("COMMIT");
    return rows[0];
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  }
}

export async function recognizeFaceAndMarkAttendance(imageBase64) {
  const probeResult = await extractEmbedding(imageBase64);
  const probeEmbedding = probeResult.embedding;
  if (!Array.isArray(probeEmbedding) || probeEmbedding.length === 0) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "No face embedding found in the probe image.");
  }

  const storageMode = await resolveEmbeddingStorageMode();
  const candidatesQuery =
    storageMode === "employee_faces"
      ? `
          SELECT ef.employee_id AS "employeeId", e.name AS "employeeName", ef.embedding AS "rawEmbedding"
          FROM employee_faces ef
          INNER JOIN employees e ON e.id = ef.employee_id
          WHERE e.is_active = TRUE
        `
      : `
          SELECT ef.employee_id AS "employeeId", e.name AS "employeeName", ef.embedding::text AS "rawEmbedding"
          FROM face_embeddings ef
          INNER JOIN employees e ON e.id = ef.employee_id
          WHERE e.is_active = TRUE AND ef.is_primary = TRUE
        `;
  const { rows } = await db.query(candidatesQuery);
  if (rows.length === 0) {
    return {
      matched: false,
      message: "No registered faces found."
    };
  }

  const candidates = rows
    .map((item) => {
      const parsedEmbedding = parseEmbeddingValue(item.rawEmbedding);
      return parsedEmbedding
        ? {
            employeeId: item.employeeId,
            employeeName: item.employeeName,
            embedding: parsedEmbedding
          }
        : null;
    })
    .filter(Boolean);

  if (candidates.length === 0) {
    throw new ApiError(StatusCodes.BAD_GATEWAY, "Stored embeddings are invalid.");
  }

  const compareResult = await compareEmbeddings(
    probeEmbedding,
    candidates.map((item) => item.embedding)
  );

  if (!compareResult.is_match || compareResult.match_index === null || compareResult.match_index === undefined) {
    return {
      matched: false,
      score: compareResult.best_score ?? 0,
      message: "Face not recognized."
    };
  }

  const matchedEmployee = candidates[compareResult.match_index];
  if (!matchedEmployee) {
    throw new ApiError(StatusCodes.BAD_GATEWAY, "Invalid recognition index from face service.");
  }

  const attendance = await markAttendance(matchedEmployee.employeeId, "face-recognition");
  return {
    matched: true,
    employeeId: matchedEmployee.employeeId,
    employeeName: matchedEmployee.employeeName,
    score: compareResult.best_score ?? 0,
    attendance
  };
}
