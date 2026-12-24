import type { PropertySummary } from "@portal/shared/types/property";
import Link from "next/link";
import { PropertyImage } from "@/components/property/property-image";
import { formatPrice } from "@/lib/format-price";
import { getPropertyHighlights } from "@/lib/property-highlights";
import { operationLabels, propertyTypeLabels } from "@/lib/property-labels";

const imageSizes =
  "(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

type PropertyCardProps = { property: PropertySummary };

export function PropertyCard({ property }: PropertyCardProps) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-muted">
        <div className="absolute inset-0 transition-transform duration-700 ease-out motion-safe:group-hover:scale-105">
          <PropertyImage
            url={property.primaryImageUrl}
            alternativeText={`Foto de ${property.title}`}
            sizes={imageSizes}
          />
        </div>
        <p className="absolute bottom-0 left-0 rounded-tr-lg bg-background px-3 py-1.5 text-sm font-medium">
          {operationLabels[property.operation]}
        </p>
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="font-display text-2xl tabular-nums">
          {formatPrice(property.price, property.currency, property.operation)}
        </p>
        <h3 className="mt-2 font-medium wrap-break-word decoration-primary underline-offset-4 group-hover:underline">
          {/* El enlace cubre toda la tarjeta sin repetir su contenido. */}
          <Link
            href={`/properties/${property.id}`}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-primary"
          >
            {property.title}
          </Link>
        </h3>
        <p className="mt-1 mb-4 flex flex-wrap gap-x-2 text-sm text-muted-foreground">
          <span>{propertyTypeLabels[property.type]}</span>
          <span aria-hidden="true">/</span>
          <span>
            {property.district}, {property.department}
          </span>
        </p>
        <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-sm">
          {getPropertyHighlights(property).map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
