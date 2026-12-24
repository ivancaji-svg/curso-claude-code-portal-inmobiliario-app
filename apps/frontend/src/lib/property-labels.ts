import type { OperationType, PropertyType } from "@portal/shared/types/domain";

export const operationLabels: Record<OperationType, string> = {
  SALE: "En venta",
  RENT: "En arriendo",
};

export const propertyTypeLabels: Record<PropertyType, string> = {
  HOUSE: "Casa",
  APARTMENT: "Departamento",
  LAND: "Terreno",
  OFFICE: "Oficina",
  COMMERCIAL: "Local comercial",
  OTHER: "Otro",
};
