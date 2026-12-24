import Image from "next/image";

type PropertyImageProps = {
  url: string | null;
  alternativeText: string;
  /** Ancho que ocupa la imagen, para descargar un tamaño adecuado. */
  sizes: string;
  /** Para la imagen más visible al abrir la página. */
  preload?: boolean;
};

/** Ocupa todo su contenedor, que debe tener posición relativa. */
export function PropertyImage({
  url,
  alternativeText,
  sizes,
  preload = false,
}: PropertyImageProps) {
  if (url) {
    return (
      <Image
        src={url}
        alt={alternativeText}
        fill
        sizes={sizes}
        preload={preload}
        className="object-cover"
      />
    );
  }

  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6" />
      </svg>
      Sin fotos
    </div>
  );
}
