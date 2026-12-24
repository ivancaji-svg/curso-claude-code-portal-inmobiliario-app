import type { PropertyDetail as PropertyDetailData } from "@portal/shared/types/property";
import { PropertyImage } from "@/components/property/property-image";
import { formatPrice } from "@/lib/format-price";
import { getPropertyFacts } from "@/lib/property-facts";
import { operationLabels, propertyTypeLabels } from "@/lib/property-labels";

const headingClassName = "text-xl font-semibold tracking-tight";

type PropertyDetailProps = { property: PropertyDetailData };

export function PropertyDetail({ property }: PropertyDetailProps) {
  const { images, features } = property;
  const primaryImage = images.find((image) => image.isPrimary) ?? images[0];

  return (
    <article>
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <p className="text-muted-foreground">
            {propertyTypeLabels[property.type]} ·{" "}
            {operationLabels[property.operation]}
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight wrap-break-word">
            {property.title}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {property.district}, {property.province}, {property.department}
          </p>
        </div>
        <p className="text-2xl font-semibold">
          {formatPrice(property.price, property.currency, property.operation)}
        </p>
      </header>
      <div className="relative mt-6 aspect-4/3 overflow-hidden rounded-lg bg-muted sm:aspect-video">
        <PropertyImage
          url={primaryImage?.url ?? null}
          alternativeText={`Foto de ${property.title}`}
          sizes="(min-width: 1152px) 1104px, 100vw"
        />
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="grid min-w-0 content-start gap-10">
          <section>
            <h2 className={headingClassName}>Descripción</h2>
            <p className="mt-3 max-w-prose leading-7 wrap-break-word whitespace-pre-line">
              {property.description}
            </p>
          </section>
          {features.length > 0 ? (
            <section>
              <h2 className={headingClassName}>Características</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {features.map((feature) => (
                  <li key={feature} className="rounded-md bg-muted px-3 py-1.5">
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <section>
            <h2 className={headingClassName}>Ubicación</h2>
            <address className="mt-3 leading-7 not-italic">
              {property.address}
              <br />
              {property.district}, {property.province}, {property.department}
            </address>
          </section>
        </div>
        <section className="self-start rounded-lg border border-border p-5">
          <h2 className={headingClassName}>Datos del inmueble</h2>
          <dl className="mt-3 divide-y divide-border">
            {getPropertyFacts(property).map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </article>
  );
}
