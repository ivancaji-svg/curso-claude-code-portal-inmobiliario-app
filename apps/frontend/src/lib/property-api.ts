import type { ApiSuccess } from "@portal/shared/types/api";
import type { PropertyDetail } from "@portal/shared/types/property";
import { readBackendUrl } from "@/lib/backend-url";

/**
 * Consulta desde el servidor el detalle en la API REST. Devuelve null si la
 * propiedad no existe, no está publicada o el ID no es válido.
 */
export async function fetchPropertyDetail(
  propertyId: string,
): Promise<PropertyDetail | null> {
  const response = await fetch(
    `${readBackendUrl()}/api/properties/${encodeURIComponent(propertyId)}`,
  );

  if (response.status === 404 || response.status === 400) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`La API respondió ${response.status} al pedir el detalle.`);
  }

  const body: ApiSuccess<PropertyDetail> = await response.json();
  return body.data;
}
