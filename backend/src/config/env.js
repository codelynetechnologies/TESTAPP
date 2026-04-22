import dotenv from "dotenv";

dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required.");
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is required.");
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  databaseUrl: process.env.DATABASE_URL,
  faceServiceUrl: process.env.FACE_SERVICE_URL || "http://localhost:8000",
  faceServiceTimeoutMs: Number(process.env.FACE_SERVICE_TIMEOUT_MS || 10000),
  faceServiceMaxRetries: Number(process.env.FACE_SERVICE_MAX_RETRIES || 2),
  faceServiceRetryDelayMs: Number(process.env.FACE_SERVICE_RETRY_DELAY_MS || 400),
  frontendOrigin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  devAuthBypass: process.env.DEV_AUTH_BYPASS === "true",
  devAdminEmail: process.env.DEV_ADMIN_EMAIL || "admin@company.com",
  devAdminPassword: process.env.DEV_ADMIN_PASSWORD || "admin123"
};
