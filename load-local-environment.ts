import { existsSync } from "node:fs";

/** Carga .env.local en las herramientas que se ejecutan fuera de Next.js. */
export function loadLocalEnvironment() {
  if (existsSync(".env.local")) {
    process.loadEnvFile(".env.local");
  }
}
