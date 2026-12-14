import { defineConfig } from "drizzle-kit";

// drizzle-kit (PLAN.md step 32): `npm run db:generate` writes a SQL migration
// in drizzle/ from src/db/schema.ts; `npm run db:migrate` applies the pending
// ones to the database in DATABASE_URL (read from .env.local).
// Migrations are committed and reviewed like code; never edit an applied one.
try {
  process.loadEnvFile(".env.local");
} catch {
  // No .env.local (e.g. in CI): DATABASE_URL comes from the environment.
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  strict: true,
});
