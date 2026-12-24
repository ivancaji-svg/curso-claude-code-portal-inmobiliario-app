import { describe, expect, it } from "vitest";
import { seedProperties } from "@/repositories/database/seed/seed-data";
import { seedImages } from "@/repositories/database/seed/seed-images";

describe("seedProperties", () => {
  it("utiliza identificadores únicos", () => {
    const identifiers = new Set(seedProperties.map(({ id }) => id));

    expect(identifiers.size).toBe(seedProperties.length);
  });

  it.each(["HOUSE", "APARTMENT", "LAND", "OFFICE"])(
    "incluye %s publicadas en venta y en arriendo",
    (type) => {
      const operations = seedProperties
        .filter((property) => property.type === type && property.isPublished)
        .map(({ operation }) => operation);

      expect(new Set(operations)).toEqual(new Set(["SALE", "RENT"]));
    },
  );

  it("incluye destacadas y al menos una sin publicar", () => {
    expect(seedProperties.some(({ isFeatured }) => isFeatured)).toBe(true);
    expect(seedProperties.some(({ isPublished }) => !isPublished)).toBe(true);
  });
});

describe("seedImages", () => {
  it("da una sola foto principal a cada propiedad publicada", () => {
    const publishedIds = seedProperties
      .filter(({ isPublished }) => isPublished)
      .map(({ id }) => id);
    const primaryImageIds = seedImages
      .filter(({ isPrimary }) => isPrimary)
      .map(({ propertyId }) => propertyId);

    expect(primaryImageIds.toSorted()).toEqual(publishedIds.toSorted());
  });
});
