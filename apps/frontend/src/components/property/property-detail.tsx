import type { PropertyDetail as PropertyDetailData } from "@portal/shared/types/property";
import { PropertyContact } from "@/components/property/property-contact";
import { PropertyGallery } from "@/components/property/property-gallery";
import { PropertyMap } from "@/components/property/property-map";
import { formatPrice } from "@/lib/format-price";
import { buildFullAddress } from "@/lib/google-maps";
import { getPropertyFacts } from "@/lib/property-facts";
import { operationLabels, propertyTypeLabels } from "@/lib/property-labels";

const headingClassName = "font-display text-2xl md:text-3xl";

type PropertyDetailProps = { property: PropertyDetailData };

export function PropertyDetail({ property }: PropertyDetailProps) {
  const { images, features } = property;
  // Incluye el ID: Next.js puede conservar oculto el detalle anterior.
  const contactSectionId = `contacto-${property.id}`;

  return (
    <article>
      <PropertyGallery images={images} propertyTitle={property.title} />
      <header className="mt-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-5 border-b border-border pb-8 md:mt-10">
        <div className="min-w-0 max-w-4xl">
          <p className="text-muted-foreground">
            {propertyTypeLabels[property.type]} ·{" "}
            {operationLabels[property.operation]}
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight wrap-break-word md:text-5xl">
            {property.title}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            {property.district}, {property.province}, {property.department}
          </p>
        </div>
        <p className="font-display text-3xl tabular-nums md:text-4xl">
          {formatPrice(property.price, property.currency, property.operation)}
        </p>
      </header>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <div className="grid min-w-0 content-start gap-12">
          <section>
            <h2 className={headingClassName}>Descripción</h2>
            <p className="mt-4 max-w-prose text-lg leading-8 text-pretty wrap-break-word whitespace-pre-line">
              {property.description}
            </p>
          </section>
          {features.length > 0 ? (
            <section>
              <h2 className={headingClassName}>Características</h2>
              <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
                {features.map((feature) => (
                  <li key={feature} className="border-b border-border py-3">
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <section>
            <h2 className={headingClassName}>Ubicación</h2>
            <address className="mt-4 text-lg leading-8 not-italic">
              {property.address}
              <br />
              {property.district}, {property.province}, {property.department}
            </address>
            <PropertyMap fullAddress={buildFullAddress(property)} />
          </section>
          <section id={contactSectionId}>
            <h2 className={headingClassName}>Solicitar información</h2>
            <PropertyContact property={property} />
          </section>
        </div>
        <section className="on-dark self-start rounded-lg bg-ink p-6 lg:sticky lg:top-28 lg:p-8">
          <h2 className="font-display text-2xl">Datos del inmueble</h2>
          <dl className="mt-4 divide-y divide-ink-foreground/15">
            {getPropertyFacts(property).map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="text-right font-medium tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <a
            href={`#${contactSectionId}`}
            className="mt-6 block rounded-md bg-ink-foreground px-5 py-3 text-center font-medium text-ink transition-colors hover:bg-ink-muted"
          >
            Solicitar información
          </a>
        </section>
      </div>
    </article>
  );
}
