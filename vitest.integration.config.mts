import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { loadLocalEnvironment } from "./load-local-environment";

loadLocalEnvironment();

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.integration.test.ts"],
  },
});
