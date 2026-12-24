import { AddressMap } from "@/components/property/address-map";
import { buildMapSearchUrl, readGoogleMapsApiKey } from "@/lib/google-maps";

type PropertyMapProps = { fullAddress: string };

/** Se ejecuta en el servidor, donde está disponible la clave de Google Maps. */
export function PropertyMap({ fullAddress }: PropertyMapProps) {
  const apiKey = readGoogleMapsApiKey();

  return (
    <div className="mt-6">
      {apiKey ? (
        <AddressMap
          key={fullAddress}
          apiKey={apiKey}
          fullAddress={fullAddress}
        />
      ) : (
        <p className="rounded-lg bg-muted px-4 py-10 text-center text-muted-foreground">
          El mapa no está disponible por el momento.
        </p>
      )}
      <p className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <span className="text-sm text-muted-foreground">
          La ubicación puede ser aproximada.
        </span>
        <a
          href={buildMapSearchUrl(fullAddress)}
          target="_blank"
          rel="noreferrer"
          className="py-1 font-medium text-primary underline-offset-4 hover:underline"
        >
          Abrir en Google Maps
          <span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
      </p>
    </div>
  );
}
