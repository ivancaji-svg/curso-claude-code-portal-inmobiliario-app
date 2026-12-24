type EnvironmentVariables = Record<string, string | undefined>;

const allowedProtocols = ["postgres:", "postgresql:"];

/** Obtiene la URL de PostgreSQL sin incluir su valor en los errores. */
export function readDatabaseUrl(
  environment: EnvironmentVariables = process.env,
): string {
  const databaseUrl = environment.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("Falta la variable de entorno DATABASE_URL.");
  }

  if (
    !URL.canParse(databaseUrl) ||
    !allowedProtocols.includes(new URL(databaseUrl).protocol)
  ) {
    throw new Error("DATABASE_URL no es una URL de PostgreSQL válida.");
  }

  return databaseUrl;
}
