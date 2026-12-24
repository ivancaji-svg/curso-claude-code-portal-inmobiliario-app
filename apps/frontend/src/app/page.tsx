import { CallToAction } from "@/components/landing/call-to-action";
import { Hero } from "@/components/landing/hero";
import { PropertySection } from "@/components/landing/property-section";
import { PropertyTypeLinks } from "@/components/landing/property-type-links";

export default function HomePage() {
  return (
    <>
      <Hero />
      <PropertySection
        title="Propiedades destacadas"
        description="Una selección de lo mejor del portal."
        query={{ featured: true, limit: 6 }}
        link={{ label: "Ver todas", href: "/properties" }}
      />
      <PropertyTypeLinks />
      <PropertySection
        title="Comprar"
        description="Las últimas propiedades en venta."
        query={{ operation: "SALE", limit: 3 }}
        hasTintedBackground
        link={{
          label: "Ver propiedades en venta",
          href: "/properties?operation=SALE",
        }}
      />
      <PropertySection
        title="Arrendar"
        description="Las últimas propiedades en arriendo."
        query={{ operation: "RENT", limit: 3 }}
        link={{
          label: "Ver propiedades en arriendo",
          href: "/properties?operation=RENT",
        }}
      />
      <CallToAction />
    </>
  );
}
