import {
  propertyFilterSchema,
  type PropertyFilterName,
  type PropertyFilters,
} from "@portal/shared/schemas/property-list-query";

export type PropertyFilterValues = Record<PropertyFilterName, string>;

const filterNames = propertyFilterSchema.keyof().options;

/** Lee los filtros de la URL y descarta solo los que no son válidos. */
export function parsePropertyFilters(
  searchParameters: Pick<URLSearchParams, "get">,
): PropertyFilters {
  const entries = filterNames.flatMap((name) => {
    const result = propertyFilterSchema.shape[name].safeParse(
      searchParameters.get(name) ?? undefined,
    );
    return result.success && result.data !== undefined
      ? [[name, result.data]]
      : [];
  });

  return Object.fromEntries(entries);
}

/** Convierte los filtros en valores para los campos del formulario. */
export function toFilterValues(filters: PropertyFilters): PropertyFilterValues {
  return Object.fromEntries(
    filterNames.map((name) => [name, String(filters[name] ?? "")]),
  ) as PropertyFilterValues;
}

/** Crea la dirección del catálogo sin incluir los filtros vacíos. */
export function createCatalogUrl(values: PropertyFilterValues): string {
  const searchParameters = new URLSearchParams();
  for (const name of filterNames) {
    const value = values[name].trim();
    if (value) {
      searchParameters.set(name, value);
    }
  }

  return searchParameters.size > 0
    ? `/properties?${searchParameters}`
    : "/properties";
}
