import type { PropertySummary } from "@portal/shared/types/property";

const areaFormatter = new Intl.NumberFormat("es-PE", {
  maximumFractionDigits: 2,
});

function formatCount(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Resume dormitorios, baños y superficie, sin los datos que no corresponden. */
export function getPropertyHighlights({
  bedrooms,
  bathrooms,
  usableArea,
  totalArea,
}: Pick<
  PropertySummary,
  "bedrooms" | "bathrooms" | "usableArea" | "totalArea"
>): string[] {
  const highlights: string[] = [];

  if (bedrooms) {
    highlights.push(formatCount(bedrooms, "dormitorio", "dormitorios"));
  }
  if (bathrooms) {
    highlights.push(formatCount(bathrooms, "baño", "baños"));
  }
  // Los terrenos no tienen superficie útil: se muestra la total.
  if (usableArea !== null) {
    highlights.push(`${areaFormatter.format(usableArea)} m² útiles`);
  } else if (totalArea !== null) {
    highlights.push(`${areaFormatter.format(totalArea)} m² totales`);
  }

  return highlights;
}
