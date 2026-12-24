import { useEffect, useRef, useState } from "react";
import { drawAreaMap, locateAddress } from "@/lib/google-maps-client";

export type AddressMapStatus = "loading" | "ready" | "not-found" | "error";

/** Carga el mapa recién cuando su contenedor está por verse en pantalla. */
export function useAddressMap(apiKey: string, fullAddress: string) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasMapRef = useRef(false);
  const [status, setStatus] = useState<AddressMapStatus>("loading");

  useEffect(() => {
    const container = containerRef.current;
    if (!container || hasMapRef.current) {
      return;
    }
    let isCancelled = false;

    async function showMap(mapContainer: HTMLDivElement) {
      try {
        const location = await locateAddress(apiKey, fullAddress);
        if (isCancelled) {
          return;
        }
        if (!location) {
          setStatus("not-found");
          return;
        }
        hasMapRef.current = true;
        await drawAreaMap(mapContainer, location);
        setStatus("ready");
      } catch (error) {
        console.error("No se pudo cargar Google Maps:", error);
        if (!isCancelled) {
          setStatus("error");
        }
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void showMap(container);
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(container);

    return () => {
      isCancelled = true;
      observer.disconnect();
    };
  }, [apiKey, fullAddress]);

  return { containerRef, status };
}
