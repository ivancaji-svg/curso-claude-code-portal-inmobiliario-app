import Link from "next/link";

export function CallToAction() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-4 pb-16 sm:px-6">
      <div className="flex flex-col items-start gap-6 rounded-lg bg-primary p-8 text-primary-foreground md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            ¿Todavía no encuentras lo que buscas?
          </h2>
          <p className="mt-1">
            Revisa el catálogo completo o ingresa a tu cuenta.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/properties"
            className="rounded-md bg-background px-5 py-3 font-medium text-foreground hover:opacity-90"
          >
            Ver propiedades
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-current px-5 py-3 font-medium hover:opacity-90"
          >
            Ingresar
          </Link>
        </div>
      </div>
    </section>
  );
}
