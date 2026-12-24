import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertyCatalog } from "@/components/catalog/property-catalog";
import { PropertyGridSkeleton } from "@/components/property/property-grid-skeleton";

export const metadata: Metadata = {
  title: "Propiedades en venta y arriendo | Portal Inmobiliario",
  description:
    "Explora casas, departamentos, terrenos y oficinas en venta y arriendo en Perú.",
};

export default function PropertiesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 md:py-16 sm:px-6">
      {/* Los parámetros de la URL solo se conocen al atender la visita. */}
      <Suspense fallback={<PropertyGridSkeleton count={6} />}>
        <PropertyCatalog />
      </Suspense>
    </div>
  );
}
