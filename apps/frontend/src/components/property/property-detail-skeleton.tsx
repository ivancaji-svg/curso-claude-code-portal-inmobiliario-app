/** Reserva el espacio del detalle mientras se carga. */
export function PropertyDetailSkeleton() {
  return (
    <div role="status">
      <p className="sr-only">Cargando la propiedad…</p>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="h-5 w-40 rounded bg-muted" />
        <div className="mt-3 h-8 w-4/5 max-w-xl rounded bg-muted" />
        <div className="mt-3 h-5 w-56 rounded bg-muted" />
        <div className="mt-6 aspect-4/3 rounded-lg bg-muted sm:aspect-video" />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem]">
          <div className="h-48 rounded-lg bg-muted" />
          <div className="h-80 rounded-lg bg-muted" />
        </div>
      </div>
    </div>
  );
}
