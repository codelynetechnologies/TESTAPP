import dotenv from "dotenv";
import pkg from "pg";

dotenv.config();

const { Client } = pkg;

async function run() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  await client.connect();
  await client.query(`
    ALTER TABLE IF EXISTS employees
      ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

    ALTER TABLE IF EXISTS attendance
      ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

    ALTER TABLE IF EXISTS face_embeddings
      ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
  `);

  console.log("Fixed: updated_at columns ensured.");
  await client.end();
}

run().catch((error) => {
  console.error("Fix failed:", error.message);
  process.exit(1);
});
