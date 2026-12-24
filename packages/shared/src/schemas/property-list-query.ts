import { z } from "zod";
import { operationTypes, propertyTypes } from "../types/domain";

export const maximumSearchLength = 100;

export const propertySortOrders = [
  "newest",
  "price-asc",
  "price-desc",
  "area-asc",
  "area-desc",
] as const;
export type PropertySortOrder = (typeof propertySortOrders)[number];
export const defaultPropertySortOrder: PropertySortOrder = "newest";

/** Un parámetro ausente o en blanco equivale a no filtrar. */
function optionalParameter<Schema extends z.ZodType>(schema: Schema) {
  return z
    .preprocess(
      (value) =>
        typeof value === "string" ? value.trim() || undefined : value,
      schema.optional(),
    )
    .optional();
}

/** Lista separada por comas, por ejemplo "HOUSE,APARTMENT". */
function optionalList<Item extends z.ZodType>(itemSchema: Item) {
  return z
    .preprocess((value) => {
      if (typeof value !== "string") {
        return value;
      }
      const items = value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      return items.length > 0 ? items : undefined;
    }, z.array(itemSchema).optional())
    .optional();
}

const text = z.string().max(maximumSearchLength);
const amount = z.coerce.number().min(0).max(999_999_999_999);
const roomCount = z.coerce.number().int().min(0).max(100);

/** Filtros y orden del catálogo, representados en la URL con los mismos nombres. */
export const propertyFilterSchema = z.object({
  search: optionalParameter(text),
  operation: optionalParameter(z.enum(operationTypes)),
  type: optionalList(z.enum(propertyTypes)),
  minPrice: optionalParameter(amount),
  maxPrice: optionalParameter(amount),
  // Cantidad mínima de dormitorios y baños.
  bedrooms: optionalParameter(roomCount),
  bathrooms: optionalParameter(roomCount),
  minUsableArea: optionalParameter(amount),
  district: optionalParameter(text),
  province: optionalParameter(text),
  department: optionalParameter(text),
  sort: optionalParameter(z.enum(propertySortOrders)),
});

export type PropertyFilters = z.output<typeof propertyFilterSchema>;
export type PropertyFilterName = keyof PropertyFilters;

/** Parámetros admitidos por GET /api/properties. */
export const propertyListQuerySchema = propertyFilterSchema.extend({
  featured: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export type PropertyListQuery = z.output<typeof propertyListQuerySchema>;
