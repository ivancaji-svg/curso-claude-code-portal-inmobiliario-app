import Link from "next/link";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import {
  loginLink,
  mainNavigationLinks,
} from "@/components/layout/navigation-links";

export function SiteHeader() {
  return (
    <header className="relative border-b border-border">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Portal Inmobiliario
        </Link>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {mainNavigationLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  {label}
                </Link>
              </li>
            ))}
            <li className="ml-3">
              <Link
                href={loginLink.href}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                {loginLink.label}
              </Link>
            </li>
          </ul>
        </nav>
        <MobileNavigation />
      </div>
    </header>
  );
}
