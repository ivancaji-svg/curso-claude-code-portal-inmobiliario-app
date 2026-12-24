import { PropertySearchForm } from "@/components/landing/property-search-form";

export function Hero() {
  return (
    <section className="bg-muted">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance md:text-5xl">
          Encuentra tu próximo hogar en Perú
        </h1>
        <p className="mt-4 mb-8 max-w-xl text-lg text-muted-foreground">
          Casas, departamentos, terrenos y oficinas en venta y arriendo.
        </p>
        <PropertySearchForm />
      </div>
    </section>
  );
}
