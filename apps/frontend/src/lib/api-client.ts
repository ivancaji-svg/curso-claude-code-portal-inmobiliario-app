import type { ApiError, ApiSuccess } from "@portal/shared/types/api";

/** Consulta la API REST y devuelve el contenido de "data". */
export async function fetchFromApi<Data>(path: string): Promise<Data> {
  const response = await fetch(path);

  if (!response.ok) {
    const error: Partial<ApiError> = await response.json().catch(() => ({}));
    throw new Error(error.message ?? "No se pudo completar la solicitud.");
  }

  const body: ApiSuccess<Data> = await response.json();
  return body.data;
}
