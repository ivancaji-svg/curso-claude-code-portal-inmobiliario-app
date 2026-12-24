import type { PropertyType } from "@portal/shared/types/domain";
import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { brandPhotos } from "@/lib/brand-photos";

type PropertyTypeLink = {
  type: PropertyType;
  label: string;
  description: string;
  photoUrl: string;
  /** Posición en la cuadrícula de escritorio. */
  className: string;
  sizes: string;
};

const propertyTypeLinks: PropertyTypeLink[] = [
  {
    type: "HOUSE",
    label: "Casas",
    description: "Con jardín, piscina o patio",
    photoUrl: brandPhotos.house,
    className: "sm:col-span-2 lg:row-span-2",
    sizes: "(min-width: 1280px) 616px, (min-width: 1024px) 50vw, 100vw",
  },
  {
    type: "APARTMENT",
    label: "Departamentos",
    description: "De estreno, amoblados y dúplex",
    photoUrl: brandPhotos.apartment,
    className: "sm:col-span-2",
    sizes: "(min-width: 1280px) 616px, (min-width: 1024px) 50vw, 100vw",
  },
  {
    type: "OFFICE",
    label: "Oficinas",
    description: "Implementadas o en planta libre",
    photoUrl: brandPhotos.office,
    className: "",
    sizes: "(min-width: 1280px) 300px, (min-width: 640px) 50vw, 100vw",
  },
  {
    type: "LAND",
    label: "Terrenos",
    description: "Para construir o invertir",
    photoUrl: brandPhotos.land,
    className: "",
    sizes: "(min-width: 1280px) 300px, (min-width: 640px) 50vw, 100vw",
  },
];

/** Accesos al catálogo filtrado por tipo de propiedad. */
export function PropertyTypeLinks() {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-24"
    >
      <h2 id={headingId} className="mb-8 font-display text-3xl md:text-4xl">
        Explora por tipo de propiedad
      </h2>
      <ul className="grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:auto-rows-[17rem] lg:grid-cols-4">
        {propertyTypeLinks.map((link) => (
          <li key={link.type} className={link.className}>
            <Link
              href={`/properties?type=${link.type}`}
              className="group on-dark relative isolate flex size-full flex-col justify-end overflow-hidden rounded-lg bg-ink p-6"
            >
              <Image
                src={link.photoUrl}
                alt=""
                fill
                sizes={link.sizes}
                className="-z-20 object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-linear-to-t from-ink/90 via-ink/25 to-transparent"
              />
              <span className="font-display text-2xl">{link.label}</span>
              <span className="mt-1 text-sm">{link.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
