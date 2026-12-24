import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { getDatabase } from "@/repositories/database/client";
import {
  features,
  inquiries,
  properties,
  propertyFeatures,
  propertyImages,
} from "@/repositories/database/schema";
import {
  seedFeatureNames,
  seedProperties,
} from "@/repositories/database/seed/seed-data";
import { seedImages } from "@/repositories/database/seed/seed-images";
import { seedDatabase } from "@/repositories/database/seed/seed-database";

class RollbackTestTransaction extends Error {}

describe("seedDatabase", () => {
  afterAll(async () => {
    await getDatabase().$client.end();
  });

  it("carga todo desde cero y al repetirse no duplica ni sobrescribe", async () => {
    // La transacción siempre se revierte: los datos existentes se conservan.
    const testRun = getDatabase().transaction(async (transaction) => {
      await transaction.delete(inquiries);
      await transaction.delete(properties);
      await transaction.delete(features);
      const [firstProperty] = seedProperties;

      expect(await seedDatabase(transaction)).toBe(seedProperties.length);
      await transaction
        .update(properties)
        .set({ title: "Título editado" })
        .where(eq(properties.id, firstProperty.id));
      // Simula una propiedad que perdió sus fotos y otra con una foto propia.
      const [, secondProperty] = seedProperties;
      await transaction
        .delete(propertyImages)
        .where(
          inArray(propertyImages.propertyId, [
            firstProperty.id,
            secondProperty.id,
          ]),
        );
      await transaction.insert(propertyImages).values({
        propertyId: secondProperty.id,
        url: "https://imagenes.example/propia",
        publicId: "propia",
        position: 0,
        isPrimary: true,
      });

      expect(await seedDatabase(transaction)).toBe(0);
      const countImages = (propertyId: string) =>
        transaction.$count(
          propertyImages,
          eq(propertyImages.propertyId, propertyId),
        );
      expect(await countImages(firstProperty.id)).toBe(
        seedImages.filter(({ propertyId }) => propertyId === firstProperty.id)
          .length,
      );
      expect(await countImages(secondProperty.id)).toBe(1);
      expect(await transaction.$count(properties)).toBe(seedProperties.length);
      expect(await transaction.$count(features)).toBe(seedFeatureNames.length);
      expect(await transaction.$count(propertyFeatures)).toBe(
        seedProperties.flatMap(({ featureNames }) => featureNames).length,
      );

      const [editedProperty] = await transaction
        .select({ title: properties.title })
        .from(properties)
        .where(eq(properties.id, firstProperty.id));
      expect(editedProperty.title).toBe("Título editado");

      throw new RollbackTestTransaction();
    });

    await expect(testRun).rejects.toBeInstanceOf(RollbackTestTransaction);
  });
});
