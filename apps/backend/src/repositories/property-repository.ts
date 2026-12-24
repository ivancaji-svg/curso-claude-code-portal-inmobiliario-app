import { and, asc, desc, eq } from "drizzle-orm";
import { type Database, getDatabase } from "@/repositories/database/client";
import { properties, propertyImages } from "@/repositories/database/schema";
import type { PropertyListQuery } from "@portal/shared/schemas/property-list-query";

const primaryImageFirst = [
  desc(propertyImages.isPrimary),
  asc(propertyImages.position),
];

export function findPublishedProperties(
  { operation, featured, limit }: PropertyListQuery = {},
  database: Database = getDatabase(),
) {
  return database.query.properties.findMany({
    columns: {
      id: true,
      title: true,
      operation: true,
      type: true,
      price: true,
      currency: true,
      usableArea: true,
      totalArea: true,
      bedrooms: true,
      bathrooms: true,
      district: true,
      province: true,
      department: true,
      isFeatured: true,
    },
    with: {
      images: { columns: { url: true }, orderBy: primaryImageFirst, limit: 1 },
    },
    where: and(
      eq(properties.isPublished, true),
      operation && eq(properties.operation, operation),
      featured === undefined ? undefined : eq(properties.isFeatured, featured),
    ),
    limit,
    // El ID desempata para que el orden sea estable.
    orderBy: [desc(properties.createdAt), asc(properties.id)],
  });
}

export function findPublishedPropertyById(
  propertyId: string,
  database: Database = getDatabase(),
) {
  return database.query.properties.findFirst({
    columns: { isPublished: false },
    with: {
      images: {
        columns: { id: true, url: true, isPrimary: true },
        orderBy: asc(propertyImages.position),
      },
      propertyFeatures: {
        columns: {},
        with: { feature: { columns: { name: true } } },
      },
    },
    where: and(eq(properties.id, propertyId), eq(properties.isPublished, true)),
  });
}
