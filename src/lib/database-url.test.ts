import { describe, expect, it } from "vitest";
import { readDatabaseUrl } from "@/lib/database-url";

describe("readDatabaseUrl", () => {
  it("devuelve una URL de PostgreSQL válida", () => {
    const databaseUrl = "postgresql://usuario:clave@localhost:5433/portal";

    expect(readDatabaseUrl({ DATABASE_URL: databaseUrl })).toBe(databaseUrl);
  });

  it.each([undefined, ""])("falla cuando falta la variable (%s)", (value) => {
    expect(() => readDatabaseUrl({ DATABASE_URL: value })).toThrow(
      "Falta la variable de entorno DATABASE_URL.",
    );
  });

  it.each(["texto-secreto", "mysql://usuario:texto-secreto@localhost/portal"])(
    "rechaza una URL inválida sin revelar su valor",
    (value) => {
      expect(() => readDatabaseUrl({ DATABASE_URL: value })).toThrow(
        /^DATABASE_URL no es una URL de PostgreSQL válida\.$/,
      );
    },
  );
});
