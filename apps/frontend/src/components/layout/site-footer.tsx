import Link from "next/link";
import { mainNavigationLinks } from "@/components/layout/navigation-links";

export function SiteFooter() {
  return (
    <footer className="on-dark bg-ink">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-3xl" translate="no">
            Portal Inmobiliario
          </p>
          <p className="mt-2 text-ink-muted">
            Propiedades en venta y arriendo en Perú.
          </p>
        </div>
        <nav aria-label="Pie de página">
          <ul className="flex flex-wrap gap-x-8 gap-y-1">
            {mainNavigationLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-block py-2 underline-offset-4 hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
