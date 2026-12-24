import { describe, expect, it } from "vitest";
import {
  createCatalogUrl,
  parsePropertyFilters,
  toFilterValues,
} from "@/lib/property-filters";

describe("filtros del catálogo", () => {
  it("lee los filtros válidos y descarta los demás", () => {
    const searchParameters = new URLSearchParams(
      "operation=SALE&type=HOUSE,CASTILLO&minPrice=&maxPrice=250000&bedrooms=3&bathrooms=x&district=Surco&otro=1",
    );

    expect(parsePropertyFilters(searchParameters)).toEqual({
      operation: "SALE",
      maxPrice: 250000,
      bedrooms: 3,
      district: "Surco",
    });
  });

  it("crea una URL sin filtros vacíos y la vuelve a leer", () => {
    const filters = {
      search: "vista al mar",
      operation: "RENT" as const,
      type: ["HOUSE" as const, "LAND" as const],
      minUsableArea: 80,
    };
    const url = createCatalogUrl(toFilterValues(filters));

    expect(url).toBe(
      "/properties?search=vista+al+mar&operation=RENT&type=HOUSE%2CLAND&minUsableArea=80",
    );
    expect(
      parsePropertyFilters(new URL(url, "http://localhost").searchParams),
    ).toEqual(filters);
    expect(createCatalogUrl(toFilterValues({}))).toBe("/properties");
  });
});
