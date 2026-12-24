import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "@/repositories/database/schema";
import {
  seedFeatureNames,
  seedProperties,
} from "@/repositories/database/seed/seed-data";
import { seedImages } from "@/repositories/database/seed/seed-images";

const { features, properties, propertyFeatures, propertyImages } = schema;

/**
 * Agrega los datos de desarrollo que falten. No modifica ni elimina
 * registros existentes. Devuelve la cantidad de propiedades agregadas.
 */
export async function seedDatabase(
  database: NodePgDatabase<typeof schema>,
): Promise<number> {
  return database.transaction(async (transaction) => {
    await transaction
      .insert(features)
      .values(seedFeatureNames.map((name) => ({ name })))
      .onConflictDoNothing();

    const insertedProperties = await transaction
      .insert(properties)
      .values(
        // Drizzle ignora featureNames porque no es una columna.
        seedProperties.map((property) => ({
          ...property,
          updatedAt: property.createdAt,
        })),
      )
      .onConflictDoNothing({ target: properties.id })
      .returning({ id: properties.id });

    const storedFeatures = await transaction.select().from(features);
    const featureIdByName = new Map(
      storedFeatures.map(({ id, name }) => [name.toLowerCase(), id]),
    );
    const insertedPropertyIds = new Set(insertedProperties.map(({ id }) => id));

    const propertyFeatureValues = seedProperties
      .filter(({ id }) => insertedPropertyIds.has(id))
      .flatMap(({ id, featureNames }) =>
        featureNames.map((featureName) => {
          const featureId = featureIdByName.get(featureName.toLowerCase());
          if (!featureId) {
            throw new Error(`No existe la característica "${featureName}".`);
          }
          return { propertyId: id, featureId };
        }),
      );

    if (propertyFeatureValues.length > 0) {
      await transaction.insert(propertyFeatures).values(propertyFeatureValues);
    }

    // Solo completa las propiedades sin fotos: no se mezcla con las cargadas.
    const propertiesWithImages = await transaction
      .selectDistinct({ propertyId: propertyImages.propertyId })
      .from(propertyImages);
    const illustratedPropertyIds = new Set(
      propertiesWithImages.map(({ propertyId }) => propertyId),
    );
    const missingImages = seedImages.filter(
      ({ propertyId }) => !illustratedPropertyIds.has(propertyId),
    );

    if (missingImages.length > 0) {
      await transaction.insert(propertyImages).values(missingImages);
    }

    return insertedProperties.length;
  });
}
