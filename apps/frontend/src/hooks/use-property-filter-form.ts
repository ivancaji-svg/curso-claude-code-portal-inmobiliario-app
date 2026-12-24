import type { PropertyFilters } from "@portal/shared/schemas/property-list-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createCatalogUrl,
  type PropertyFilterValues,
  toFilterValues,
} from "@/lib/property-filters";

function isPriceRangeInvalid({ minPrice, maxPrice }: PropertyFilterValues) {
  return (
    minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice)
  );
}

/** Mantiene los campos del catálogo y refleja en la URL los que se aplican. */
export function usePropertyFilterForm(filters: PropertyFilters) {
  const router = useRouter();
  const appliedValues = toFilterValues(filters);
  const appliedUrl = createCatalogUrl(appliedValues);
  const [previousUrl, setPreviousUrl] = useState(appliedUrl);
  const [values, setValues] = useState(appliedValues);
  const [hasPriceError, setHasPriceError] = useState(false);

  // Al cambiar la URL, adopta sus filtros sin recrear los campos ni perder el foco.
  if (previousUrl !== appliedUrl) {
    setPreviousUrl(appliedUrl);
    setValues(appliedValues);
    setHasPriceError(false);
  }

  /** Cambia los campos sin aplicarlos todavía. */
  function changeValues(changes: Partial<PropertyFilterValues>) {
    setValues((current) => ({ ...current, ...changes }));
  }

  function navigateTo(nextUrl: string) {
    if (nextUrl !== appliedUrl) {
      // Conserva la posición para seguir ajustando los filtros.
      router.push(nextUrl, { scroll: false });
    }
  }

  /** Aplica todos los campos. Devuelve false si el rango de precio no es válido. */
  function applyValues(changes: Partial<PropertyFilterValues> = {}): boolean {
    const nextValues = { ...values, ...changes };
    const isInvalid = isPriceRangeInvalid(nextValues);
    setValues(nextValues);
    setHasPriceError(isInvalid);

    if (isInvalid) {
      return false;
    }

    navigateTo(createCatalogUrl(nextValues));
    return true;
  }

  /** Cambia el orden aunque haya un rango de precio sin corregir. */
  function changeSort(sort: string) {
    const validValues = isPriceRangeInvalid(values) ? appliedValues : values;
    applyValues({ ...validValues, sort });
  }

  const activeFilterCount = Object.entries(appliedValues).filter(
    ([name, value]) => value && name !== "search" && name !== "sort",
  ).length;

  return {
    values,
    hasPriceError,
    activeFilterCount,
    // Limpiar la búsqueda y los filtros conserva el orden elegido.
    clearedUrl: createCatalogUrl(toFilterValues({ sort: filters.sort })),
    changeValues,
    applyValues,
    changeSort,
  };
}

export type PropertyFilterForm = ReturnType<typeof usePropertyFilterForm>;
