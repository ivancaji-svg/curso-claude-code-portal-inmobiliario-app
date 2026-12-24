export const userRoles = ["USER", "ADMIN"] as const;
export type UserRole = (typeof userRoles)[number];

export const operationTypes = ["SALE", "RENT"] as const;
export type OperationType = (typeof operationTypes)[number];

export const propertyTypes = [
  "HOUSE",
  "APARTMENT",
  "LAND",
  "OFFICE",
  "COMMERCIAL",
  "OTHER",
] as const;
export type PropertyType = (typeof propertyTypes)[number];

export const currencies = ["USD"] as const;
export type Currency = (typeof currencies)[number];
