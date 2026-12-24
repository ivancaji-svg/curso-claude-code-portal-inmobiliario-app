import type { PropertySummary } from "@portal/shared/types/property";
import { PropertyGrid } from "@/components/property/property-grid";

type PropertyResultsProps = {
  /** Sin definir mientras se cargan. */
  properties: PropertySummary[] | undefined;
  hasError: boolean;
  emptyMessage: string;
  onRetry: () => void;
};

/** Muestra un listado de propiedades o su estado de carga, vacío o error. */
export function PropertyResults({
  properties,
  hasError,
  emptyMessage,
  onRetry,
}: PropertyResultsProps) {
  if (properties) {
    return properties.length > 0 ? (
      <PropertyGrid properties={properties} />
    ) : (
      <p className="text-muted-foreground">{emptyMessage}</p>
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

  return (
    <p role="status" className="min-h-40 text-muted-foreground">
      Cargando propiedades…
    </p>
  );
}
