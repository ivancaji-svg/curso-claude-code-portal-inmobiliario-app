import { afterAll, describe, expect, it } from "vitest";
import { type Database, getDatabase } from "@/repositories/database/client";
import {
  features,
  properties,
  propertyFeatures,
  propertyImages,
} from "@/repositories/database/schema";
import {
  findPublishedProperties,
  findPublishedPropertyById,
} from "@/repositories/property-repository";

class RollbackTestTransaction extends Error {}

/** Ejecuta la prueba en una transacción que siempre se revierte. */
async function inTemporaryTransaction(
  test: (database: Database) => Promise<void>,
) {
  await expect(
    getDatabase().transaction(async (transaction) => {
      await test(transaction);
      throw new RollbackTestTransaction();
    }),
  ).rejects.toBeInstanceOf(RollbackTestTransaction);
}

async function createProperty(
  database: Database,
  overrides: Partial<typeof properties.$inferInsert>,
) {
  const [property] = await database
    .insert(properties)
    .values({
      title: "Propiedad de prueba",
      description: "Descripción",
      operation: "SALE",
      type: "HOUSE",
      price: 100000,
      address: "Av. José Larco 345",
      district: "Miraflores",
      province: "Lima",
      department: "Lima",
      isPublished: true,
      ...overrides,
    })
    .returning();
  return property;
}

afterAll(async () => {
  await getDatabase().$client.end();
});

describe("property-repository", () => {
  it("lista solo las publicadas, de la más reciente a la más antigua", () =>
    inTemporaryTransaction(async (database) => {
      const older = await createProperty(database, {
        createdAt: new Date("2099-01-01T00:00:00Z"),
      });
      const newer = await createProperty(database, {
        createdAt: new Date("2099-01-02T00:00:00Z"),
      });
      const unpublished = await createProperty(database, {
        isPublished: false,
      });

      const identifiers = (await findPublishedProperties({}, database)).map(
        ({ id }) => id,
      );

      expect(identifiers.slice(0, 2)).toEqual([newer.id, older.id]);
      expect(identifiers).not.toContain(unpublished.id);
    }));

  it("obtiene la imagen principal en el listado y todas en el detalle", () =>
    inTemporaryTransaction(async (database) => {
      const property = await createProperty(database, {
        createdAt: new Date("2099-01-01T00:00:00Z"),
      });
      const createImage = (position: number, isPrimary: boolean) => ({
        propertyId: property.id,
        publicId: `prueba-${position}`,
        url: `https://imagenes.example/${position}`,
        position,
        isPrimary,
      });
      await database
        .insert(propertyImages)
        .values([createImage(1, true), createImage(0, false)]);
      const [feature] = await database
        .insert(features)
        .values({ name: "Característica de prueba" })
        .returning();
      await database
        .insert(propertyFeatures)
        .values({ propertyId: property.id, featureId: feature.id });

      const [summary] = await findPublishedProperties({}, database);
      const detail = await findPublishedPropertyById(property.id, database);

      expect(summary.images).toEqual([{ url: "https://imagenes.example/1" }]);
      expect(detail?.images.map(({ url }) => url)).toEqual([
        "https://imagenes.example/0",
        "https://imagenes.example/1",
      ]);
      expect(detail?.propertyFeatures).toEqual([
        { feature: { name: "Característica de prueba" } },
      ]);
      expect(detail).not.toHaveProperty("isPublished");
    }));

  it("filtra por operación y destacadas, y limita la cantidad", () =>
    inTemporaryTransaction(async (database) => {
      const createdAt = new Date("2099-01-01T00:00:00Z");
      const featuredRent = await createProperty(database, {
        createdAt,
        operation: "RENT",
        isFeatured: true,
      });
      await createProperty(database, { createdAt, operation: "RENT" });
      await createProperty(database, { createdAt, isFeatured: true });

      const result = await findPublishedProperties(
        { operation: "RENT", featured: true },
        database,
      );
      expect(result[0].id).toBe(featuredRent.id);
      expect(
        result.every(
          ({ operation, isFeatured }) => operation === "RENT" && isFeatured,
        ),
      ).toBe(true);

      expect(await findPublishedProperties({ limit: 2 }, database)).toHaveLength(
        2,
      );
    }));

  it("no obtiene el detalle de una propiedad sin publicar", () =>
    inTemporaryTransaction(async (database) => {
      const property = await createProperty(database, { isPublished: false });

      expect(
        await findPublishedPropertyById(property.id, database),
      ).toBeUndefined();
    }));
});
