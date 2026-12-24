import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { readDatabaseUrl } from "@/lib/database-url";
import * as schema from "@/repositories/database/schema";

function createDatabase() {
  const pool = new Pool({ connectionString: readDatabaseUrl() });
  // Sin este manejador, un corte en una conexión inactiva detiene el proceso.
  pool.on("error", (error) => {
    console.error("Error en una conexión inactiva de PostgreSQL:", error.message);
  });

  return drizzle({ client: pool, schema });
}

type DatabaseWithPool = ReturnType<typeof createDatabase>;

/** Base de datos o transacción sobre la que operan los repositorios. */
export type Database = NodePgDatabase<typeof schema>;

// Se conserva en globalThis para no abrir un pool nuevo en cada recarga en desarrollo.
const globalWithDatabase = globalThis as typeof globalThis & {
  portalDatabase?: DatabaseWithPool;
};

/** Conecta de forma diferida para que el build no necesite la base de datos. */
export function getDatabase(): DatabaseWithPool {
  globalWithDatabase.portalDatabase ??= createDatabase();
  return globalWithDatabase.portalDatabase;
}
