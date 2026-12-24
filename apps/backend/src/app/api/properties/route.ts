import { connection } from "next/server";
import {
  errorResponse,
  successResponse,
  withErrorHandling,
} from "@/lib/api-response";
import { propertyListQuerySchema } from "@portal/shared/schemas/property-list-query";
import { listPublishedProperties } from "@/services/property-service";

export async function GET(request: Request) {
  // Evita que el build consulte la base de datos y congele la respuesta.
  await connection();

  const query = propertyListQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );

  if (!query.success) {
    const parameterNames = [
      ...new Set(query.error.issues.map(({ path }) => String(path[0]))),
    ];
    return errorResponse(
      `Parámetros no válidos: ${parameterNames.join(", ")}`,
      400,
    );
  }

  return withErrorHandling(async () =>
    successResponse(await listPublishedProperties(query.data)),
  );
}
