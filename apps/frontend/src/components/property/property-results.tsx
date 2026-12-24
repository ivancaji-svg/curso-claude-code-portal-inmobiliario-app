import type { PropertySummary } from "@portal/shared/types/property";
import { PropertyGrid } from "@/components/property/property-grid";
import { PropertyGridSkeleton } from "@/components/property/property-grid-skeleton";

type PropertyResultsProps = {
  /** Sin definir mientras se cargan. */
  properties: PropertySummary[] | undefined;
  hasError: boolean;
  emptyMessage: string;
  /** Cantidad de tarjetas que se reservan durante la carga. */
  skeletonCount: number;
  onRetry: () => void;
};

/** Muestra un listado de propiedades o su estado de carga, vacío o error. */
export function PropertyResults({
  properties,
  hasError,
  emptyMessage,
  skeletonCount,
  onRetry,
}: PropertyResultsProps) {
  if (properties) {
    return properties.length > 0 ? (
      <PropertyGrid properties={properties} />
    ) : (
      <p className="rounded-lg border border-dashed border-border px-4 py-12 text-center text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  if (hasError) {
    return (
      <div role="alert">
        <p>No pudimos cargar las propiedades.</p>
        <button
          type="button"
          className="mt-3 rounded-md border border-border px-4 py-2 font-medium hover:bg-muted"
          onClick={onRetry}
        >
          Reintentar
        </button>
      </div>
    );
  }

  return <PropertyGridSkeleton count={skeletonCount} />;
}
