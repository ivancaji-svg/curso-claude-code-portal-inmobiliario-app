import type { PropertyDetail } from "@portal/shared/types/property";
import { formatArea, formatCount } from "@/lib/property-highlights";
import { operationLabels, propertyTypeLabels } from "@/lib/property-labels";

export type PropertyFact = { label: string; value: string };

/** Lista los datos del inmueble, sin los que no se registraron. */
export function getPropertyFacts(property: PropertyDetail): PropertyFact[] {
  const { usableArea, totalArea, bedrooms, bathrooms } = property;
  const { parkingSpaces, ageInYears } = property;

  const facts: { label: string; value: string | null }[] = [
    { label: "Operación", value: operationLabels[property.operation] },
    { label: "Tipo", value: propertyTypeLabels[property.type] },
    {
      label: "Superficie útil",
      value: usableArea === null ? null : formatArea(usableArea),
    },
    {
      label: "Superficie total",
      value: totalArea === null ? null : formatArea(totalArea),
    },
    { label: "Dormitorios", value: bedrooms ? String(bedrooms) : null },
    { label: "Baños", value: bathrooms ? String(bathrooms) : null },
    {
      label: "Estacionamientos",
      value: parkingSpaces === null ? null : String(parkingSpaces),
    },
    { label: "Antigüedad", value: formatAge(ageInYears) },
  ];

  return facts.filter((fact): fact is PropertyFact => fact.value !== null);
}

function formatAge(ageInYears: number | null): string | null {
  if (ageInYears === null) {
    return null;
  }
  return ageInYears === 0
    ? "Menos de 1 año"
    : formatCount(ageInYears, "año", "años");
}
