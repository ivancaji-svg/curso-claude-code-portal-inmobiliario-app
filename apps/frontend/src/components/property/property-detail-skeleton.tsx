/** Reserva el espacio del detalle mientras se carga. */
export function PropertyDetailSkeleton() {
  return (
    <div role="status">
      <p className="sr-only">Cargando la propiedad…</p>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="aspect-4/3 rounded-lg bg-foreground/10 sm:aspect-video lg:aspect-21/9" />
        <div className="mt-10 h-5 w-40 rounded-md bg-foreground/10" />
        <div className="mt-3 h-12 w-4/5 max-w-xl rounded-md bg-foreground/10" />
        <div className="mt-3 h-6 w-56 rounded-md bg-foreground/10" />
        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
          <div className="h-48 rounded-lg bg-foreground/10" />
          <div className="h-80 rounded-lg bg-foreground/10" />
        </div>
      </div>
    </div>
  );
}
