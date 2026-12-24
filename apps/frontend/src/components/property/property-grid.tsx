import type { PropertySummary } from "@portal/shared/types/property";
import { PropertyCard } from "@/components/property/property-card";

type PropertyGridProps = { properties: PropertySummary[] };

export function PropertyGrid({ properties }: PropertyGridProps) {
  return (
    // Las columnas dependen del ancho disponible, no del de la pantalla.
    <div className="@container">
      <ul className="grid gap-6 @xl:grid-cols-2 @3xl:grid-cols-3">
        {properties.map((property) => (
          <li key={property.id}>
            <PropertyCard property={property} />
          </li>
        ))}
      </ul>
    </div>
  );
}
