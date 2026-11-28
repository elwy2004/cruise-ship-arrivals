// Creates the test database on the local dev Postgres (npm run db) and applies migrations.
import pg from "pg";
import { execSync } from "node:child_process";
const admin = new pg.Client({ connectionString: "postgresql://csa:csa@localhost:5455/csa" });
await admin.connect();
const exists = await admin.query("SELECT 1 FROM pg_database WHERE datname = 'csa_test'");
if (!exists.rowCount) await admin.query("CREATE DATABASE csa_test");
await admin.end();
execSync("npx prisma migrate deploy", { stdio: "inherit", env: { ...process.env, DATABASE_URL: "postgresql://csa:csa@localhost:5455/csa_test" } });
