import type { PropertyDetail } from "@portal/shared/types/property";

type PropertyLocation = Pick<
  PropertyDetail,
  "address" | "district" | "province" | "department"
>;

/** Ej.: "Av. José Larco 345, Miraflores, Lima, Lima, Perú". */
export function buildFullAddress({
  address,
  district,
  province,
  department,
}: PropertyLocation): string {
  return [address, district, province, department, "Perú"].join(", ");
}

/**
 * Clave de Google Maps, o null si falta. El servidor la entrega a la página
 * para cargar el mapa: debe estar restringida por dominio y por API.
 */
export function readGoogleMapsApiKey(): string | null {
  return process.env.GOOGLE_MAPS_API_KEY?.trim() || null;
}

/** URL para abrir la dirección en Google Maps. No necesita clave. */
export function buildMapSearchUrl(fullAddress: string): string {
  const parameters = new URLSearchParams({ api: "1", query: fullAddress });
  return `https://www.google.com/maps/search/?${parameters}`;
}
