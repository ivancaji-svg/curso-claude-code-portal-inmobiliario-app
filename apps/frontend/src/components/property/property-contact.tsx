import type { PropertyDetail } from "@portal/shared/types/property";
import { ContactForm } from "@/components/property/contact-form";
import { readWeb3FormsAccessKey } from "@/lib/web3forms";

type PropertyContactProps = {
  property: Pick<PropertyDetail, "id" | "title">;
};

/** Se ejecuta en el servidor, donde está disponible la configuración. */
export function PropertyContact({ property }: PropertyContactProps) {
  const accessKey = readWeb3FormsAccessKey();

  return accessKey ? (
    // Solo pasa al navegador los datos que necesita el formulario.
    <ContactForm
      accessKey={accessKey}
      property={{ id: property.id, title: property.title }}
    />
  ) : (
    <p className="mt-6 rounded-lg bg-muted px-4 py-10 text-center text-muted-foreground">
      El formulario de contacto no está disponible por el momento.
    </p>
  );
}
