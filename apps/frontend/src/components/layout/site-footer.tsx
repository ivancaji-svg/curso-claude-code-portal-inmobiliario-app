import Link from "next/link";
import { mainNavigationLinks } from "@/components/layout/navigation-links";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 text-sm sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold">Portal Inmobiliario</p>
          <p className="mt-1 text-muted-foreground">
            Propiedades en venta y arriendo en Perú.
          </p>
        </div>
        <nav aria-label="Pie de página">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {mainNavigationLinks.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className="inline-block py-2 hover:underline">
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
