import type { PropertySummary } from "@portal/shared/types/property";
import Link from "next/link";
import { PropertyImage } from "@/components/property/property-image";
import { formatPrice } from "@/lib/format-price";
import { getPropertyHighlights } from "@/lib/property-highlights";
import { operationLabels, propertyTypeLabels } from "@/lib/property-labels";

const imageSizes =
  "(min-width: 1152px) 360px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

type PropertyCardProps = { property: PropertySummary };

export function PropertyCard({ property }: PropertyCardProps) {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background transition-shadow hover:shadow-md">
      <div className="relative aspect-4/3 bg-muted">
        <PropertyImage
          url={property.primaryImageUrl}
          alternativeText={`Foto de ${property.title}`}
          sizes={imageSizes}
        />
        <p className="absolute top-3 left-3 rounded-md bg-background px-2.5 py-1 text-sm font-medium">
          {operationLabels[property.operation]}
        </p>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm text-muted-foreground">
          {propertyTypeLabels[property.type]}
        </p>
        <h3 className="mt-1 font-medium">
          {/* El enlace cubre toda la tarjeta sin repetir su contenido. */}
          <Link
            href={`/properties/${property.id}`}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary"
          >
            {property.title}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {property.district}, {property.department}
        </p>
        <p className="mt-auto pt-4 text-lg font-semibold">
          {formatPrice(property.price, property.currency, property.operation)}
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {getPropertyHighlights(property).map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
