import Link from "next/link";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import {
  loginLink,
  mainNavigationLinks,
} from "@/components/layout/navigation-links";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" translate="no" className="font-display text-xl whitespace-nowrap lg:text-2xl">
          Portal Inmobiliario
        </Link>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center lg:gap-2">
            {mainNavigationLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="rounded-md px-3 py-2 font-medium decoration-primary decoration-2 underline-offset-8 hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
            <li className="ml-3">
              <Link
                href={loginLink.href}
                className="rounded-md bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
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
