"use client";

import { type AddressMapStatus, useAddressMap } from "@/hooks/use-address-map";

const messages: Record<Exclude<AddressMapStatus, "ready">, string> = {
  loading: "Cargando el mapa…",
  "not-found": "No pudimos ubicar esta dirección en el mapa.",
  error: "El mapa no está disponible por el momento.",
};

type AddressMapProps = { apiKey: string; fullAddress: string };

export function AddressMap({ apiKey, fullAddress }: AddressMapProps) {
  const { containerRef, status } = useAddressMap(apiKey, fullAddress);

  return (
    <div className="relative aspect-square overflow-hidden rounded-lg bg-muted sm:aspect-video">
      <div
        ref={containerRef}
        role="group"
        aria-label={`Mapa de ${fullAddress}`}
        className="size-full"
      />
      {status === "ready" ? null : (
        <p
          role="status"
          className="absolute inset-0 flex items-center justify-center p-4 text-center text-muted-foreground"
        >
          {messages[status]}
        </p>
      )}
    </div>
  );
}
