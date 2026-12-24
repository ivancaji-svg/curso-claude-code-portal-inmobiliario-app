"use client";

import Link from "next/link";
import { useId } from "react";
import { PropertyResults } from "@/components/property/property-results";
import { useProperties } from "@/hooks/use-properties";
import type { PropertyListQuery } from "@portal/shared/schemas/property-list-query";

type PropertySectionProps = {
  title: string;
  description: string;
  query: PropertyListQuery;
  link: { label: string; href: string };
  hasTintedBackground?: boolean;
};

export function PropertySection({
  title,
  description,
  query,
  link,
  hasTintedBackground = false,
}: PropertySectionProps) {
  const headingId = useId();
  const { data: properties, error, mutate } = useProperties(query);

  return (
    <section
      aria-labelledby={headingId}
      className={hasTintedBackground ? "bg-muted" : undefined}
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h2 id={headingId} className="font-display text-3xl md:text-4xl">
              {title}
            </h2>
            <p className="mt-2 text-muted-foreground">{description}</p>
          </div>
          <Link
            href={link.href}
            className="py-1 font-medium text-primary underline-offset-4 hover:underline"
          >
            {link.label}
          </Link>
        </div>
        <PropertyResults
          properties={properties}
          hasError={Boolean(error)}
          emptyMessage="Aún no hay propiedades disponibles en esta sección."
          skeletonCount={query.limit ?? 3}
          onRetry={() => mutate()}
        />
      </div>
    </section>
  );
}
