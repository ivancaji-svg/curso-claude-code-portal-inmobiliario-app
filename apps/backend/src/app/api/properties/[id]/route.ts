import { connection } from "next/server";
import { z } from "zod";
import {
  errorResponse,
  successResponse,
  withErrorHandling,
} from "@/lib/api-response";
import { getPublishedProperty } from "@/services/property-service";

const propertyIdSchema = z.uuid();

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/properties/[id]">,
) {
  await connection();
  const propertyId = propertyIdSchema.safeParse((await params).id);

  if (!propertyId.success) {
    return errorResponse("El ID de la propiedad no es válido", 400);
  }

  return withErrorHandling(async () => {
    const property = await getPublishedProperty(propertyId.data);

    return property
      ? successResponse(property)
      : errorResponse("Propiedad no encontrada", 404);
  });
}
