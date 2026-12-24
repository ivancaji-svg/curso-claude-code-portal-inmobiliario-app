import Image from "next/image";
import { PropertySearchForm } from "@/components/landing/property-search-form";
import { brandPhotos } from "@/lib/brand-photos";

export function Hero() {
  return (
    <section className="on-dark relative isolate flex min-h-[calc(100svh-5rem)] flex-col justify-end overflow-hidden bg-ink">
      <Image
        src={brandPhotos.coast}
        alt="Vista aérea de la Costa Verde y los edificios de Miraflores, en Lima"
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover motion-safe:animate-settle"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/45 to-transparent"
      />
      <div className="mx-auto w-full max-w-7xl px-4 pt-40 pb-10 sm:px-6 md:pb-14">
        <h1 className="max-w-4xl font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl xl:text-8xl">
          Encuentra tu próximo hogar en Perú
        </h1>
        <p className="mt-5 mb-10 max-w-xl text-lg text-pretty">
          Casas, departamentos, terrenos y oficinas en venta y arriendo.
        </p>
        <PropertySearchForm />
      </div>
    </section>
  );
}
