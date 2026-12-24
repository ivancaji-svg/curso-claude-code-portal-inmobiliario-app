import { describe, expect, it } from "vitest";
import { getPropertyHighlights } from "@/lib/property-highlights";

describe("getPropertyHighlights", () => {
  it("resume dormitorios, baños y superficie útil", () => {
    expect(
      getPropertyHighlights({
        bedrooms: 3,
        bathrooms: 1,
        usableArea: 84.5,
        totalArea: 90,
      }),
    ).toEqual(["3 dormitorios", "1 baño", "84.5 m² útiles"]);
  });

  it("muestra solo la superficie total en un terreno", () => {
    expect(
      getPropertyHighlights({
        bedrooms: null,
        bathrooms: null,
        usableArea: null,
        totalArea: 1500,
      }),
    ).toEqual(["1,500 m² totales"]);
  });
});
