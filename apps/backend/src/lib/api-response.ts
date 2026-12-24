import type { ApiError, ApiSuccess } from "@portal/shared/types/api";

export function successResponse<Data>(data: Data, status = 200): Response {
  const body: ApiSuccess<Data> = { data };
  return Response.json(body, { status });
}

export function errorResponse(message: string, status: number): Response {
  const body: ApiError = { message, status };
  return Response.json(body, { status });
}

/** Convierte los fallos inesperados en un 500 sin exponer detalles internos. */
export async function withErrorHandling(
  createResponse: () => Promise<Response>,
): Promise<Response> {
  try {
    return await createResponse();
  } catch (error) {
    console.error("Error inesperado en la API:", error);
    return errorResponse("Ocurrió un error interno. Intenta nuevamente.", 500);
  }
}
