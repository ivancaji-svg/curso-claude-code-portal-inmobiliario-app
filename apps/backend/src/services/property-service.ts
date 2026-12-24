import {
  findPublishedProperties,
  findPublishedPropertyById,
} from "@/repositories/property-repository";
import type { PropertyListQuery } from "@portal/shared/schemas/property-list-query";
import type { PropertyDetail, PropertySummary } from "@portal/shared/types/property";

export async function listPublishedProperties(
  query: PropertyListQuery = {},
): Promise<PropertySummary[]> {
  const storedProperties = await findPublishedProperties(query);

  return storedProperties.map(({ images, ...property }) => ({
    ...property,
    primaryImageUrl: images[0]?.url ?? null,
  }));
}

/** Devuelve null si la propiedad no existe o no está publicada. */
export async function getPublishedProperty(
  propertyId: string,
): Promise<PropertyDetail | null> {
  const storedProperty = await findPublishedPropertyById(propertyId);

  if (!storedProperty) {
    return null;
  }

  const { propertyFeatures, createdAt, updatedAt, ...property } =
    storedProperty;

  return {
    ...property,
    features: propertyFeatures
      .map(({ feature }) => feature.name)
      .sort((first, second) => first.localeCompare(second, "es")),
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
}
