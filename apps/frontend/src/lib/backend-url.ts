/** Origen del backend. Solo existe en el servidor: el navegador usa /api. */
export function readBackendUrl(): string {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl || !URL.canParse(backendUrl)) {
    throw new Error(
      "BACKEND_URL debe contener la URL del backend (ver apps/frontend/.env.example).",
    );
  }

  return new URL(backendUrl).origin;
}
