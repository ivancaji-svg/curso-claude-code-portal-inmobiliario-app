"use client";

type PropertyErrorProps = { retry: () => void };

export default function PropertyError({ retry }: PropertyErrorProps) {
  return (
    <div role="alert" className="py-10">
      <h1 className="text-3xl font-semibold tracking-tight">
        No pudimos cargar la propiedad
      </h1>
      <p className="mt-3 text-muted-foreground">
        Ocurrió un problema de nuestro lado. Intenta nuevamente.
      </p>
      <button
        type="button"
        className="mt-6 rounded-md border border-border px-4 py-2 font-medium hover:bg-muted"
        onClick={() => retry()}
      >
        Reintentar
      </button>
    </div>
  );
}
