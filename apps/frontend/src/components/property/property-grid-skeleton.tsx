import { propertyGridClassName } from "@/components/property/property-grid";

type PropertyGridSkeletonProps = { count: number };

/** Reserva el espacio de las tarjetas mientras se cargan. */
export function PropertyGridSkeleton({ count }: PropertyGridSkeletonProps) {
  return (
    <div role="status">
      <p className="sr-only">Cargando propiedades…</p>
      <div aria-hidden="true" className="@container motion-safe:animate-pulse">
        <div className={propertyGridClassName}>
          {Array.from({ length: count }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-lg border border-border"
            >
              <div className="aspect-4/3 bg-muted" />
              <div className="grid gap-3 p-4">
                <div className="h-4 w-1/3 rounded bg-muted" />
                <div className="h-5 w-5/6 rounded bg-muted" />
                <div className="h-4 w-1/2 rounded bg-muted" />
                <div className="mt-4 h-6 w-2/5 rounded bg-muted" />
                <div className="h-4 w-3/4 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
