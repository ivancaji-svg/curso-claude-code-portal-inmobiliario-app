import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  lte,
  sql,
  type SQL,
  type SQLWrapper,
} from "drizzle-orm";
import { type Database, getDatabase } from "@/repositories/database/client";
import { properties, propertyImages } from "@/repositories/database/schema";
import {
  defaultPropertySortOrder,
  type PropertyListQuery,
  type PropertySortOrder,
} from "@portal/shared/schemas/property-list-query";

const primaryImageFirst = [
  desc(propertyImages.isPrimary),
  asc(propertyImages.position),
];

const searchableText = sql`concat_ws(' ', ${properties.title}, ${properties.district}, ${properties.province}, ${properties.department}, ${properties.description})`;

/** Exige que aparezcan todas las palabras, sin distinguir tildes ni mayúsculas. */
function containsWords(source: SQLWrapper, text: string) {
  const conditions = text
    .split(/\s+/)
    .filter(Boolean)
    // % y _ son comodines de ILIKE: se escapan para buscarlos literalmente.
    .map((word) => `%${word.replace(/[\\%_]/g, "\\$&")}%`)
    .map((pattern) => sql`unaccent(${source}) ilike unaccent(${pattern})`);

  return and(...conditions);
}

/** Admite ubicaciones en formato de URL, como "jesus-maria". */
function matchesLocation(column: SQLWrapper, location: string) {
  return containsWords(column, location.replaceAll("-", " "));
}

function createFilterConditions(query: PropertyListQuery) {
  const conditions: (SQL | undefined)[] = [];
  const addCondition = <Value>(
    value: Value | undefined,
    createCondition: (value: Value) => SQL | undefined,
  ) => {
    if (value !== undefined) {
      conditions.push(createCondition(value));
    }
  };

  addCondition(query.search, (text) => containsWords(searchableText, text));
  addCondition(query.operation, (value) => eq(properties.operation, value));
  addCondition(query.type, (values) => inArray(properties.type, values));
  addCondition(query.minPrice, (value) => gte(properties.price, value));
  addCondition(query.maxPrice, (value) => lte(properties.price, value));
  addCondition(query.bedrooms, (value) => gte(properties.bedrooms, value));
  addCondition(query.bathrooms, (value) => gte(properties.bathrooms, value));
  addCondition(query.minUsableArea, (value) =>
    gte(properties.usableArea, value),
  );
  addCondition(query.district, (value) =>
    matchesLocation(properties.district, value),
  );
  addCondition(query.province, (value) =>
    matchesLocation(properties.province, value),
  );
  addCondition(query.department, (value) =>
    matchesLocation(properties.department, value),
  );
  addCondition(query.featured, (value) => eq(properties.isFeatured, value));

  return conditions;
}

// Los terrenos solo tienen superficie total.
const comparableArea = sql`coalesce(${properties.usableArea}, ${properties.totalArea})`;

const sortExpressions: Record<PropertySortOrder, SQL[]> = {
  newest: [],
  "price-asc": [asc(properties.price)],
  "price-desc": [desc(properties.price)],
  "area-asc": [sql`${comparableArea} asc nulls last`],
  "area-desc": [sql`${comparableArea} desc nulls last`],
};

export function findPublishedProperties(
  query: PropertyListQuery = {},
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
      ...createFilterConditions(query),
    ),
    limit: query.limit,
    // La fecha y el ID desempatan para que el orden sea estable.
    orderBy: [
      ...sortExpressions[query.sort ?? defaultPropertySortOrder],
      desc(properties.createdAt),
      asc(properties.id),
    ],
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
