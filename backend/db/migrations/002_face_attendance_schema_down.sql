BEGIN;

DROP TRIGGER IF EXISTS trg_attendance_set_updated_at ON attendance;
DROP TRIGGER IF EXISTS trg_face_embeddings_set_updated_at ON face_embeddings;
DROP TRIGGER IF EXISTS trg_employees_set_updated_at ON employees;

DROP INDEX IF EXISTS idx_attendance_employee_date;
DROP INDEX IF EXISTS idx_attendance_status;
DROP INDEX IF EXISTS idx_attendance_employee_id;
DROP INDEX IF EXISTS idx_attendance_date;
DROP INDEX IF EXISTS idx_employees_is_active;
DROP INDEX IF EXISTS idx_face_embeddings_embedding_gin;
DROP INDEX IF EXISTS idx_face_embeddings_employee_id;
DROP INDEX IF EXISTS uq_face_embeddings_employee_primary;

DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS face_embeddings;
DROP TABLE IF EXISTS employees;

DROP FUNCTION IF EXISTS set_updated_at();

COMMIT;
