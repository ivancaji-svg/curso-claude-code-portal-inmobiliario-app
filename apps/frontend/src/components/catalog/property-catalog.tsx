"use client";

import type { PropertyFilters } from "@portal/shared/schemas/property-list-query";
import type { OperationType } from "@portal/shared/types/domain";
import { useSearchParams } from "next/navigation";
import { CatalogSearchForm } from "@/components/catalog/catalog-search-form";
import { FilterSidebar } from "@/components/catalog/filter-sidebar";
import { PropertyResults } from "@/components/property/property-results";
import { useProperties } from "@/hooks/use-properties";
import { usePropertyFilterForm } from "@/hooks/use-property-filter-form";
import { parsePropertyFilters } from "@/lib/property-filters";

const titles: Record<OperationType, string> = {
  SALE: "Propiedades en venta",
  RENT: "Propiedades en arriendo",
};

function describeResultCount(count: number, search: string | undefined) {
  const total =
    count === 1 ? "1 propiedad disponible" : `${count} propiedades disponibles`;
  return search ? `${total} para “${search}”` : total;
}

function describeEmptyResult({ search, ...filters }: PropertyFilters) {
  const hasFilters = Object.keys(filters).length > 0;

  if (!search && !hasFilters) {
    return "No hay propiedades disponibles por el momento.";
  }

  return [
    "No encontramos propiedades",
    search ? ` para “${search}”` : "",
    hasFilters ? " con esos filtros" : "",
    ". Prueba con otros criterios.",
  ].join("");
}

export function PropertyCatalog() {
  // Los valores no válidos de la URL se ignoran.
  const filters = parsePropertyFilters(useSearchParams());
  const form = usePropertyFilterForm(filters);
  const { data, error, isLoading, mutate } = useProperties(filters, {
    keepPreviousData: true,
  });
  // No presenta un resultado anterior vacío o previo a un error como si fuera actual.
  const isOutdated = Boolean(error) || (isLoading && !data?.length);
  const properties = isOutdated ? undefined : data;

  return (
    <>
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">
        {filters.operation ? titles[filters.operation] : "Propiedades"}
      </h1>
      <CatalogSearchForm form={form} />
      <FilterSidebar form={form}>
        <div aria-live="polite">
          {properties?.length ? (
            <h2 className="mb-4 text-muted-foreground">
              {describeResultCount(properties.length, filters.search)}
            </h2>
          ) : null}
        </div>
        <div
          aria-busy={isLoading}
          className={isLoading && properties ? "opacity-60" : undefined}
        >
          <PropertyResults
            properties={properties}
            hasError={Boolean(error)}
            emptyMessage={describeEmptyResult(filters)}
            onRetry={() => mutate()}
          />
        </div>
      </FilterSidebar>
    </>
  );
}
