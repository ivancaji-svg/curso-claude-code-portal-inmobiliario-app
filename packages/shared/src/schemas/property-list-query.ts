import { z } from "zod";
import { operationTypes } from "../types/domain";

/** Parámetros admitidos por GET /api/properties. */
export const propertyListQuerySchema = z.object({
  operation: z.enum(operationTypes).optional(),
  featured: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export type PropertyListQuery = z.output<typeof propertyListQuerySchema>;
