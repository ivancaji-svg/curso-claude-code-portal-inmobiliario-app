import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

const areaColor = "#a8184f";
const areaRadiusInMeters = 120;

let isConfigured = false;

function configureLoader(apiKey: string) {
  // La API de Google solo admite una configuración por página.
  if (!isConfigured) {
    setOptions({ key: apiKey, v: "weekly", language: "es", region: "PE" });
    isConfigured = true;
  }
}

/** Ubica la dirección escrita. Devuelve null si Google no la encuentra. */
export async function locateAddress(
  apiKey: string,
  fullAddress: string,
): Promise<google.maps.LatLng | null> {
  configureLoader(apiKey);
  const { Place } = await importLibrary("places");
  const { places } = await Place.searchByText({
    textQuery: fullAddress,
    fields: ["location"],
    maxResultCount: 1,
    language: "es",
    region: "pe",
  });

  return places[0]?.location ?? null;
}

/** Dibuja el mapa con un área, porque la ubicación puede ser aproximada. */
export async function drawAreaMap(
  container: HTMLElement,
  center: google.maps.LatLng,
): Promise<void> {
  const [{ Map, Circle }, { ColorScheme }] = await Promise.all([
    importLibrary("maps"),
    importLibrary("core"),
  ]);

  const map = new Map(container, {
    center,
    zoom: 16,
    colorScheme: ColorScheme.FOLLOW_SYSTEM,
    // Evita que el mapa capture el desplazamiento de la página.
    gestureHandling: "cooperative",
    clickableIcons: false,
    mapTypeControl: false,
    streetViewControl: false,
  });
  new Circle({
    map,
    center,
    radius: areaRadiusInMeters,
    clickable: false,
    strokeColor: areaColor,
    strokeWeight: 2,
    fillColor: areaColor,
    fillOpacity: 0.2,
  });
}
