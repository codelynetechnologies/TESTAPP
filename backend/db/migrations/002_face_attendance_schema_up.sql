BEGIN;

-- Generic trigger to keep updated_at in sync.
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Master employee table.
CREATE TABLE IF NOT EXISTS employees (
  id BIGSERIAL PRIMARY KEY,
  employee_code VARCHAR(80) NOT NULL UNIQUE,
  full_name VARCHAR(160) NOT NULL,
  email VARCHAR(180) UNIQUE,
  department VARCHAR(120),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE IF EXISTS employees
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DROP TRIGGER IF EXISTS trg_employees_set_updated_at ON employees;
CREATE TRIGGER trg_employees_set_updated_at
BEFORE UPDATE ON employees
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- Face embeddings table (normalized: one employee -> many embeddings possible).
CREATE TABLE IF NOT EXISTS face_embeddings (
  id BIGSERIAL PRIMARY KEY,
  employee_id BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  embedding DOUBLE PRECISION[] NOT NULL,
  model_name VARCHAR(80) NOT NULL DEFAULT 'insightface',
  quality_score REAL,
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE IF EXISTS face_embeddings
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DROP TRIGGER IF EXISTS trg_face_embeddings_set_updated_at ON face_embeddings;
CREATE TRIGGER trg_face_embeddings_set_updated_at
BEFORE UPDATE ON face_embeddings
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- Only one primary template per employee, while still allowing history/snapshots.
CREATE UNIQUE INDEX IF NOT EXISTS uq_face_embeddings_employee_primary
  ON face_embeddings(employee_id)
  WHERE is_primary = TRUE;

-- Fast lookup by employee.
CREATE INDEX IF NOT EXISTS idx_face_embeddings_employee_id
  ON face_embeddings(employee_id);

-- Index to speed up row retrieval before in-app cosine comparison.
CREATE INDEX IF NOT EXISTS idx_face_embeddings_embedding_gin
  ON face_embeddings
  USING gin (embedding);

-- Attendance records table (normalized reference to employees only).
CREATE TABLE IF NOT EXISTS attendance (
  id BIGSERIAL PRIMARY KEY,
  employee_id BIGINT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  check_in_time TIMESTAMPTZ,
  check_out_time TIMESTAMPTZ,
  status VARCHAR(32) NOT NULL DEFAULT 'present',
  source VARCHAR(64) NOT NULL DEFAULT 'face-recognition',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_attendance_employee_day UNIQUE (employee_id, attendance_date),
  CONSTRAINT chk_attendance_times CHECK (
    check_out_time IS NULL OR check_in_time IS NULL OR check_out_time >= check_in_time
  )
);
ALTER TABLE IF EXISTS attendance
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DROP TRIGGER IF EXISTS trg_attendance_set_updated_at ON attendance;
CREATE TRIGGER trg_attendance_set_updated_at
BEFORE UPDATE ON attendance
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- Query-performance indexes.
CREATE INDEX IF NOT EXISTS idx_employees_is_active ON employees(is_active);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_employee_id ON attendance(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance(status);
CREATE INDEX IF NOT EXISTS idx_attendance_employee_date ON attendance(employee_id, attendance_date DESC);

COMMIT;
