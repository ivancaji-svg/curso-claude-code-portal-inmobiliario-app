import { getDatabase } from "@/repositories/database/client";
import { seedDatabase } from "@/repositories/database/seed/seed-database";
import { loadLocalEnvironment } from "../load-local-environment";

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("El seed es solo para desarrollo.");
  }

  loadLocalEnvironment();
  const database = getDatabase();

  try {
    const insertedCount = await seedDatabase(database);
    console.log(`Seed completado: ${insertedCount} propiedades agregadas.`);
  } finally {
    await database.$client.end();
  }
}

main().catch((error: unknown) => {
  console.error("No se pudo ejecutar el seed:", error);
  process.exitCode = 1;
});
