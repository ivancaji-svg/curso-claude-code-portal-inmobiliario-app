import { eq } from "drizzle-orm";
import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";
import type { PoolClient } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { getDatabase } from "@/repositories/database/client";
import * as schema from "@/repositories/database/schema";

const { favorites, features, inquiries, properties } = schema;
const { propertyFeatures, propertyImages, users } = schema;

const uniqueViolation = "23505";
const foreignKeyViolation = "23503";
const checkViolation = "23514";

// Cada prueba se ejecuta en una transacción que se revierte: no deja datos.
let connection: PoolClient;
let database: ReturnType<typeof drizzle<typeof schema, PoolClient>>;

beforeEach(async () => {
  connection = await getDatabase().$client.connect();
  database = drizzle({ client: connection, schema });
  await connection.query("begin");
});

afterEach(async () => {
  await connection.query("rollback");
  connection.release();
});

afterAll(async () => {
  await getDatabase().$client.end();
});

async function createUser(email = "persona@prueba.example") {
  const [user] = await database
    .insert(users)
    .values({ name: "Persona", email, passwordHash: "hash-de-prueba" })
    .returning();
  return user;
}

async function createProperty(
  overrides: Partial<typeof properties.$inferInsert> = {},
) {
  const [property] = await database
    .insert(properties)
    .values({
      title: "Departamento en Miraflores",
      description: "Con vista al parque.",
      operation: "SALE",
      type: "APARTMENT",
      price: 185000.5,
      address: "Av. José Larco 345",
      district: "Miraflores",
      province: "Lima",
      department: "Lima",
      ...overrides,
    })
    .returning();
  return property;
}

function createImage(propertyId: string, publicId: string, isPrimary: boolean) {
  return database.insert(propertyImages).values({
    propertyId,
    publicId,
    isPrimary,
    url: `https://imagenes.example/${publicId}`,
    position: 0,
  });
}

function createInquiry(propertyId: string, userId?: string) {
  return database
    .insert(inquiries)
    .values({
      propertyId,
      userId,
      name: "Persona",
      email: "persona@prueba.example",
      message: "Quisiera más información.",
    })
    .returning();
}

async function expectViolation(operation: PromiseLike<unknown>, code: string) {
  await expect(operation).rejects.toMatchObject({ cause: { code } });
}

describe("modelo de dominio", () => {
  it("aplica valores predeterminados seguros", async () => {
    const user = await createUser();
    const property = await createProperty();

    expect(user).toMatchObject({ role: "USER", isActive: true });
    expect(property).toMatchObject({
      price: 185000.5,
      currency: "USD",
      isPublished: false,
      isFeatured: false,
      bedrooms: null,
    });
  });

  it("rechaza emails repetidos sin distinguir mayúsculas", async () => {
    await createUser("persona@prueba.example");

    await expectViolation(
      createUser("PERSONA@prueba.example"),
      uniqueViolation,
    );
  });

  it.each([
    { price: 0 },
    { usableArea: 0 },
    { totalArea: -1 },
    { bedrooms: -1 },
    { bathrooms: -1 },
    { parkingSpaces: -1 },
    { ageInYears: -1 },
  ])("rechaza valores numéricos inválidos: %o", async (overrides) => {
    await expectViolation(createProperty(overrides), checkViolation);
  });

  it("rechaza favoritos duplicados", async () => {
    const user = await createUser();
    const property = await createProperty();
    const favorite = { userId: user.id, propertyId: property.id };
    await database.insert(favorites).values(favorite);

    await expectViolation(
      database.insert(favorites).values(favorite),
      uniqueViolation,
    );
  });

  it("permite una sola imagen principal por propiedad", async () => {
    const property = await createProperty();
    await createImage(property.id, "principal", true);
    await createImage(property.id, "secundaria", false);

    await expectViolation(
      createImage(property.id, "otra-principal", true),
      uniqueViolation,
    );
  });

  it("relaciona una propiedad con sus imágenes y características", async () => {
    const property = await createProperty();
    await createImage(property.id, "principal", true);
    const createdFeatures = await database
      .insert(features)
      .values([{ name: "Prueba A" }, { name: "Prueba B" }])
      .returning();
    await database.insert(propertyFeatures).values(
      createdFeatures.map((feature) => ({
        propertyId: property.id,
        featureId: feature.id,
      })),
    );

    const result = await database.query.properties.findFirst({
      where: eq(properties.id, property.id),
      with: { images: true, propertyFeatures: { with: { feature: true } } },
    });

    expect(result?.images).toHaveLength(1);
    expect(
      result?.propertyFeatures.map(({ feature }) => feature.name).sort(),
    ).toEqual(["Prueba A", "Prueba B"]);
  });

  it("elimina imágenes y favoritos junto con la propiedad", async () => {
    const user = await createUser();
    const property = await createProperty();
    await createImage(property.id, "principal", true);
    await database
      .insert(favorites)
      .values({ userId: user.id, propertyId: property.id });

    await database.delete(properties).where(eq(properties.id, property.id));

    expect(
      await database.$count(
        propertyImages,
        eq(propertyImages.propertyId, property.id),
      ),
    ).toBe(0);
    expect(
      await database.$count(favorites, eq(favorites.propertyId, property.id)),
    ).toBe(0);
  });

  it("acepta consultas de visitantes y conserva las de usuarios eliminados", async () => {
    const user = await createUser();
    const property = await createProperty();
    const [visitorInquiry] = await createInquiry(property.id);
    const [userInquiry] = await createInquiry(property.id, user.id);
    expect(visitorInquiry.userId).toBeNull();
    expect(userInquiry.userId).toBe(user.id);

    await database.delete(users).where(eq(users.id, user.id));

    const [preservedInquiry] = await database
      .select()
      .from(inquiries)
      .where(eq(inquiries.id, userInquiry.id));
    expect(preservedInquiry.userId).toBeNull();
  });

  it("impide eliminar una propiedad con consultas", async () => {
    const property = await createProperty();
    await createInquiry(property.id);

    await expectViolation(
      database.delete(properties).where(eq(properties.id, property.id)),
      foreignKeyViolation,
    );
  });
});
