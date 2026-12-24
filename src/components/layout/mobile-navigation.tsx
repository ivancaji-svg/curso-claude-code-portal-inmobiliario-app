"use client";

import Link from "next/link";
import { type KeyboardEvent, useRef, useState } from "react";
import {
  loginLink,
  mainNavigationLinks,
} from "@/components/layout/navigation-links";

const menuId = "menu-movil";

export function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setIsOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && isOpen) {
      closeMenu();
      toggleButtonRef.current?.focus();
    }
  }

  return (
    <nav
      aria-label="Principal móvil"
      className="md:hidden"
      onKeyDown={handleKeyDown}
    >
      <button
        ref={toggleButtonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
        className="-mr-2 flex size-11 items-center justify-center rounded-md hover:bg-muted"
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d={isOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
        </svg>
      </button>
      <ul
        id={menuId}
        hidden={!isOpen}
        className="absolute inset-x-0 top-full z-10 flex flex-col gap-1 border-b border-border bg-background px-4 py-3 shadow-lg sm:px-6"
      >
        {[...mainNavigationLinks, loginLink].map(({ label, href }) => (
          <li key={href}>
            <Link
              href={href}
              className="block rounded-md px-3 py-3 font-medium hover:bg-muted"
              onClick={closeMenu}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
