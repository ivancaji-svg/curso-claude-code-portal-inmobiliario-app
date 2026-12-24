import type { Currency, OperationType, PropertyType } from "@/types/domain";

/** Datos públicos de una propiedad en un listado. */
export type PropertySummary = {
  id: string;
  title: string;
  operation: OperationType;
  type: PropertyType;
  price: number;
  currency: Currency;
  usableArea: number | null;
  totalArea: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  district: string;
  province: string;
  department: string;
  isFeatured: boolean;
  primaryImageUrl: string | null;
};

export type PropertyImage = {
  id: string;
  url: string;
  isPrimary: boolean;
};

/** Información pública completa de una propiedad. */
export type PropertyDetail = Omit<PropertySummary, "primaryImageUrl"> & {
  description: string;
  parkingSpaces: number | null;
  ageInYears: number | null;
  address: string;
  features: string[];
  images: PropertyImage[];
  /** Fechas en formato ISO 8601. */
  createdAt: string;
  updatedAt: string;
};
