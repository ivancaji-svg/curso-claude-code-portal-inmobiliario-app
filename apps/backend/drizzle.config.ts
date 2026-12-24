import { defineConfig } from "drizzle-kit";
import { loadLocalEnvironment } from "./load-local-environment";
import { readDatabaseUrl } from "./src/lib/database-url";

loadLocalEnvironment();

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/repositories/database/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: readDatabaseUrl() },
  strict: true,
});
