import useSWR from "swr";
import { fetchFromApi } from "@/lib/api-client";
import type { PropertyListQuery } from "@portal/shared/schemas/property-list-query";
import type { PropertySummary } from "@portal/shared/types/property";

type UsePropertiesOptions = {
  /** Mantiene el resultado anterior mientras carga una consulta nueva. */
  keepPreviousData?: boolean;
};

export function useProperties(
  query: PropertyListQuery = {},
  options: UsePropertiesOptions = {},
) {
  const searchParameters = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) {
      searchParameters.set(name, String(value));
    }
  }

  return useSWR<PropertySummary[], Error>(
    searchParameters.size > 0
      ? `/api/properties?${searchParameters}`
      : "/api/properties",
    fetchFromApi,
    options,
  );
}
