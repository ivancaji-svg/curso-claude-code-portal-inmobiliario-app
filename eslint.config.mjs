import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** Impide importaciones que rompan la separación entre paquetes. */
function restrictImports(files, group, message) {
  return {
    files,
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ group, message }] }],
    },
  };
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { settings: { next: { rootDir: ["apps/frontend/", "apps/backend/"] } } },
  restrictImports(
    ["apps/frontend/**/*.{ts,tsx,mts}"],
    ["@portal/backend", "@portal/backend/*", "**/backend/**", "pg", "drizzle-orm", "drizzle-orm/*"],
    "El frontend solo accede a los datos mediante la API REST.",
  ),
  restrictImports(
    ["apps/backend/**/*.{ts,tsx,mts}"],
    ["@portal/frontend", "@portal/frontend/*", "**/frontend/**"],
    "El backend no puede depender del frontend.",
  ),
  restrictImports(
    ["packages/shared/**/*.ts"],
    ["@portal/frontend*", "@portal/frontend/*", "@portal/backend*", "@portal/backend/*", "**/apps/**", "next", "next/*", "react", "pg", "drizzle-orm", "drizzle-orm/*"],
    "El paquete compartido solo contiene tipos y esquemas de validación.",
  ),
  globalIgnores([
    "**/.next/**",
    "**/out/**",
    "**/build/**",
    "**/next-env.d.ts",
    ".agents/**",
    ".claude/**",
  ]),
]);

export default eslintConfig;
