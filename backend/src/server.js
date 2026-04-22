import app from "./app.js";
import { env } from "./config/env.js";
import logger from "./config/logger.js";
import { db } from "./config/db.js";

async function bootstrap() {
  try {
    await db.query("SELECT 1");
    logger.info("PostgreSQL connection successful");
  } catch (error) {
    logger.warn({
      message: "PostgreSQL connection failed at startup. Server will continue in degraded mode.",
      error: error.message
    });
  }

  app.listen(env.port, () => {
    logger.info(`Backend server running on port ${env.port}`);
  });
}

bootstrap().catch((error) => {
  logger.error({ message: "Failed to start backend service", error: error.message, stack: error.stack });
  process.exit(1);
});
