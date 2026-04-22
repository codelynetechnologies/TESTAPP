import dotenv from "dotenv";
import pkg from "pg";

dotenv.config();

const { Client } = pkg;

const employees = [
  ["EMP001", "Aarav Sharma", "aarav.sharma@company.com", "Engineering"],
  ["EMP002", "Priya Verma", "priya.verma@company.com", "HR"],
  ["EMP003", "Rohan Mehta", "rohan.mehta@company.com", "Finance"],
  ["EMP004", "Neha Kapoor", "neha.kapoor@company.com", "Operations"],
  ["EMP005", "Vikram Singh", "vikram.singh@company.com", "Sales"]
];

async function seed() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });
  await client.connect();

  for (const [employeeCode, name, email, department] of employees) {
    await client.query(
      `INSERT INTO employees(employee_code, name, email, department, is_active)
       VALUES($1, $2, $3, $4, TRUE)
       ON CONFLICT (employee_code)
       DO UPDATE SET
         name = EXCLUDED.name,
         email = EXCLUDED.email,
         department = EXCLUDED.department,
         updated_at = NOW()`,
      [employeeCode, name, email, department]
    );
  }

  const { rows } = await client.query(
    "SELECT id, employee_code AS \"employeeCode\", name, email, department FROM employees ORDER BY employee_code"
  );
  console.log(JSON.stringify(rows, null, 2));
  await client.end();
}

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
