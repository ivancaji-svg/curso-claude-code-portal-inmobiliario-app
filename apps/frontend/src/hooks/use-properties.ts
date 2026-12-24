import useSWR from "swr";
import { fetchFromApi } from "@/lib/api-client";
import type { PropertyListQuery } from "@portal/shared/schemas/property-list-query";
import type { PropertySummary } from "@portal/shared/types/property";

export function useProperties(query: PropertyListQuery = {}) {
  const searchParameters = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) {
      searchParameters.set(name, String(value));
    }
  }

  return useSWR<PropertySummary[], Error>(
    `/api/properties?${searchParameters}`,
    fetchFromApi,
  );
}
