import { afterAll, describe, expect, it } from "vitest";
import type { PropertyListQuery } from "@portal/shared/schemas/property-list-query";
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

  it("busca en título, ubicación y descripción", () =>
    inTemporaryTransaction(async (database) => {
      const property = await createProperty(database, {
        title: "Zafiro",
        description: "Incluye mirador",
        district: "Jesús María",
        province: "Cañete",
        department: "Áncash",
      });
      const search = async (text: string) =>
        (await findPublishedProperties({ search: text }, database)).map(
          ({ id }) => id,
        );

      for (const text of [
        "zafiro",
        "zafiro mirador",
        "zafiro JESUS maria",
        "zafiro canete",
        "zafiro áncash",
      ]) {
        expect(await search(text), text).toEqual([property.id]);
      }
      expect(await search("zafiro inexistente")).toEqual([]);
    }));

  it("trata los comodines como texto y combina búsqueda y operación", () =>
    inTemporaryTransaction(async (database) => {
      const property = await createProperty(database, {
        title: "Zafiro 100% remodelado",
      });

      expect(
        await findPublishedProperties({ search: "zafiro 100%" }, database),
      ).toHaveLength(1);
      expect(
        await findPublishedProperties({ search: "zaf_ro" }, database),
      ).toEqual([]);
      expect(
        await findPublishedProperties({ search: "zafiro \\" }, database),
      ).toEqual([]);
      expect(
        await findPublishedProperties(
          { search: "zafiro", operation: "RENT" },
          database,
        ),
      ).toEqual([]);
      expect(property.operation).toBe("SALE");
    }));

  it("aplica cada filtro y permite combinarlos", () =>
    inTemporaryTransaction(async (database) => {
      const house = await createProperty(database, {
        title: "Zafiro casa",
        type: "HOUSE",
        price: 200000,
        bedrooms: 3,
        bathrooms: 2,
        usableArea: 120,
        district: "Jesús María",
        province: "Lima",
        department: "Lima",
      });
      const land = await createProperty(database, {
        title: "Zafiro terreno",
        type: "LAND",
        price: 90000,
        district: "Cayma",
        province: "Arequipa",
        department: "Arequipa",
      });
      const find = async (query: PropertyListQuery) =>
        (await findPublishedProperties({ search: "zafiro", ...query }, database))
          .map(({ id }) => id)
          .sort();

      expect(await find({})).toEqual([house.id, land.id].sort());

      const queriesForHouse: PropertyListQuery[] = [
        { type: ["HOUSE"] },
        { minPrice: 90001 },
        { minPrice: 200000, maxPrice: 200000 },
        { bedrooms: 2 },
        { bedrooms: 3 },
        { bathrooms: 2 },
        { minUsableArea: 120 },
        { district: "jesus-maria" },
        { province: "LIMA" },
        { department: "lima" },
        {
          operation: "SALE",
          type: ["HOUSE", "OFFICE"],
          maxPrice: 250000,
          bedrooms: 3,
          bathrooms: 1,
          minUsableArea: 100,
          district: "Jesús María",
        },
      ];
      for (const query of queriesForHouse) {
        expect(await find(query), JSON.stringify(query)).toEqual([house.id]);
      }

      expect(await find({ type: ["HOUSE", "LAND"] })).toEqual(
        [house.id, land.id].sort(),
      );
      expect(await find({ maxPrice: 90000 })).toEqual([land.id]);
      expect(await find({ bedrooms: 4 })).toEqual([]);
      expect(await find({ type: ["HOUSE"], department: "Arequipa" })).toEqual([]);
    }));

  it("ordena por fecha, precio y superficie", () =>
    inTemporaryTransaction(async (database) => {
      const createSortable = (
        title: string,
        year: number,
        values: Partial<typeof properties.$inferInsert>,
      ) =>
        createProperty(database, {
          title: `Zafiro ${title}`,
          createdAt: new Date(`${year}-01-01T00:00:00Z`),
          ...values,
        });
      await createSortable("casa", 2001, {
        price: 300,
        usableArea: 90,
        totalArea: 900,
      });
      await createSortable("terreno", 2002, { price: 100, totalArea: 500 });
      await createSortable("sin superficie", 2003, { price: 200 });
      await createSortable("oficina", 2004, { price: 200, usableArea: 100 });
      const findTitles = async (sort?: PropertyListQuery["sort"]) =>
        (
          await findPublishedProperties({ search: "zafiro", sort }, database)
        ).map(({ title }) => title.replace("Zafiro ", ""));

      const newestFirst = ["oficina", "sin superficie", "terreno", "casa"];
      expect(await findTitles()).toEqual(newestFirst);
      expect(await findTitles("newest")).toEqual(newestFirst);
      // Con el mismo precio, primero la más reciente.
      expect(await findTitles("price-asc")).toEqual([
        "terreno",
        "oficina",
        "sin superficie",
        "casa",
      ]);
      expect(await findTitles("price-desc")).toEqual([
        "casa",
        "oficina",
        "sin superficie",
        "terreno",
      ]);
      expect(await findTitles("area-asc")).toEqual([
        "casa",
        "oficina",
        "terreno",
        "sin superficie",
      ]);
      expect(await findTitles("area-desc")).toEqual([
        "terreno",
        "oficina",
        "casa",
        "sin superficie",
      ]);
    }));

  it("no obtiene el detalle de una propiedad sin publicar", () =>
    inTemporaryTransaction(async (database) => {
      const property = await createProperty(database, { isPublished: false });

      expect(
        await findPublishedPropertyById(property.id, database),
      ).toBeUndefined();
    }));
});
