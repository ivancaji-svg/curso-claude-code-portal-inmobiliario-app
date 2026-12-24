"use client";

import Link from "next/link";
import { useId } from "react";
import { PropertyPreviewList } from "@/components/landing/property-preview-list";
import { useProperties } from "@/hooks/use-properties";
import type { PropertyListQuery } from "@portal/shared/schemas/property-list-query";

type PropertySectionProps = {
  title: string;
  description: string;
  query: PropertyListQuery;
  link: { label: string; href: string };
};

export function PropertySection({
  title,
  description,
  query,
  link,
}: PropertySectionProps) {
  const headingId = useId();
  const { data: properties, error, mutate } = useProperties(query);

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id={headingId} className="text-2xl font-semibold tracking-tight">
            {title}
          </h2>
          <p className="mt-1 text-muted-foreground">{description}</p>
        </div>
        <Link
          href={link.href}
          className="py-1 font-medium text-primary underline-offset-4 hover:underline"
        >
          {link.label}
        </Link>
      </div>
      {properties ? (
        <PropertyPreviewList properties={properties} />
      ) : error ? (
        <div role="alert">
          <p>No pudimos cargar las propiedades.</p>
          <button
            type="button"
            className="mt-3 rounded-md border border-border px-4 py-2 font-medium hover:bg-muted"
            onClick={() => mutate()}
          >
            Reintentar
          </button>
        </div>
      ) : (
        <p role="status" className="min-h-40 text-muted-foreground">
          Cargando propiedades…
        </p>
      )}
    </section>
  );
}
