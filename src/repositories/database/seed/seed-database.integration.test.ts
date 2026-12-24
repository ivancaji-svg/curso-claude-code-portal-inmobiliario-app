import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { getDatabase } from "@/repositories/database/client";
import {
  features,
  inquiries,
  properties,
  propertyFeatures,
} from "@/repositories/database/schema";
import {
  seedFeatureNames,
  seedProperties,
} from "@/repositories/database/seed/seed-data";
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

      expect(await seedDatabase(transaction)).toBe(0);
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
