import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { db } from "../config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  const migrationsDir = path.resolve(__dirname, "../../db/migrations");
  const allFiles = await fs.readdir(migrationsDir);
  const migrationFiles = allFiles
    .filter((fileName) => fileName.endsWith("_up.sql") || fileName.endsWith("_schema.sql"))
    .sort((a, b) => a.localeCompare(b));

  for (const fileName of migrationFiles) {
    const migrationPath = path.join(migrationsDir, fileName);
    const sql = await fs.readFile(migrationPath, "utf8");
    await db.query(sql);
    console.log("Migration completed:", fileName);
  }

  await db.end();
}

run().catch(async (error) => {
  console.error("Migration failed:", error.message);
  await db.end();
  process.exit(1);
});
