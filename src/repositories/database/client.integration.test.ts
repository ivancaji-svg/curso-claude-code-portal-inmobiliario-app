import { sql } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { getDatabase } from "@/repositories/database/client";

describe("conexión con PostgreSQL", () => {
  afterAll(async () => {
    await getDatabase().$client.end();
  });

  it("ejecuta una consulta con el usuario de la aplicación", async () => {
    const result = await getDatabase().execute<{ is_superuser: boolean }>(
      sql`select rolsuper as is_superuser from pg_roles where rolname = current_user`,
    );

    expect(result.rows).toEqual([{ is_superuser: false }]);
  });

  it("tiene aplicadas las migraciones", async () => {
    const result = await getDatabase().execute<{ total: number }>(
      sql`select count(*)::int as total from drizzle.__drizzle_migrations`,
    );

    expect(result.rows[0].total).toBeGreaterThan(0);
  });
});
