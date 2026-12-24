import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PropertyDetail } from "@/components/property/property-detail";
import { PropertyDetailSkeleton } from "@/components/property/property-detail-skeleton";
import { fetchPropertyDetail } from "@/lib/property-api";

export const metadata: Metadata = {
  title: "Detalle de la propiedad | Portal Inmobiliario",
};

export default function PropertyPage({ params }: PageProps<"/properties/[id]">) {
  return (
    // El ID solo se conoce al atender la visita.
    <Suspense fallback={<PropertyDetailSkeleton />}>
      {params.then(({ id }) => (
        <PublishedProperty propertyId={id} />
      ))}
    </Suspense>
  );
}

async function PublishedProperty({ propertyId }: { propertyId: string }) {
  const property = await fetchPropertyDetail(propertyId);

  if (!property) {
    notFound();
  }

  return <PropertyDetail property={property} />;
}
