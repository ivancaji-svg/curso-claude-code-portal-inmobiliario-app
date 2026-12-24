import Link from "next/link";
import { formatPrice } from "@/lib/format-price";
import type { PropertySummary } from "@portal/shared/types/property";

type PropertyPreviewListProps = { properties: PropertySummary[] };

// Vista mínima de la landing: el Paso 8 la reemplaza por PropertyCard.
export function PropertyPreviewList({ properties }: PropertyPreviewListProps) {
  if (properties.length === 0) {
    return (
      <p className="text-muted-foreground">
        Aún no hay propiedades disponibles en esta sección.
      </p>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <li key={property.id}>
          <Link
            href={`/properties/${property.id}`}
            className="flex h-full flex-col gap-2 rounded-lg border border-border p-5 hover:bg-muted"
          >
            <h3 className="font-medium">{property.title}</h3>
            <p className="text-sm text-muted-foreground">
              {property.district}, {property.department}
            </p>
            <p className="mt-auto pt-2 text-lg font-semibold">
              {formatPrice(
                property.price,
                property.currency,
                property.operation,
              )}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
