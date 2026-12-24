import Image from "next/image";
import Link from "next/link";
import { brandPhotos } from "@/lib/brand-photos";

export function CallToAction() {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-ink">
      <Image
        src={brandPhotos.valley}
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-ink/70"
      />
      <div className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 md:py-36">
        <h2 className="max-w-2xl font-display text-4xl leading-tight md:text-5xl">
          ¿Todavía no encuentras lo que buscas?
        </h2>
        <p className="mt-4 text-lg">
          Revisa el catálogo completo o ingresa a tu cuenta.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/properties"
            className="rounded-md bg-ink-foreground px-6 py-3 font-medium text-ink transition-colors hover:bg-ink-muted"
          >
            Ver propiedades
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-current px-6 py-3 font-medium transition-colors hover:bg-ink-foreground hover:text-ink"
          >
            Ingresar
          </Link>
        </div>
      </div>
    </section>
  );
}
