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
      <PropertyResults
        properties={properties}
        hasError={Boolean(error)}
        emptyMessage="Aún no hay propiedades disponibles en esta sección."
        skeletonCount={query.limit ?? 3}
        onRetry={() => mutate()}
      />
    </section>
  );
}
