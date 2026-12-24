import type { PropertySummary } from "@portal/shared/types/property";
import { PropertyCard } from "@/components/property/property-card";

// Las columnas dependen del ancho disponible, no del de la pantalla.
export const propertyGridClassName =
  "grid gap-x-6 gap-y-12 @xl:grid-cols-2 @3xl:grid-cols-3";

type PropertyGridProps = { properties: PropertySummary[] };

export function PropertyGrid({ properties }: PropertyGridProps) {
  return (
    <div className="@container">
      <ul className={propertyGridClassName}>
        {properties.map((property) => (
          <li key={property.id}>
            <PropertyCard property={property} />
          </li>
        ))}
      </ul>
    </div>
  );
}
