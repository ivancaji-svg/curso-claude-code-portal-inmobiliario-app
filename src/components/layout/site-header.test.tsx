import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "@/components/layout/site-header";

const expectedLinks = [
  ["Inicio", "/"],
  ["Propiedades", "/properties"],
  ["Comprar", "/properties?operation=SALE"],
  ["Arrendar", "/properties?operation=RENT"],
  ["Ingresar", "/login"],
];

function readLinks(navigationName: string) {
  const navigation = screen.getByRole("navigation", { name: navigationName });
  return within(navigation)
    .queryAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);
}

describe("SiteHeader", () => {
  it("muestra los enlaces de la navegación principal en orden", () => {
    render(<SiteHeader />);

    expect(readLinks("Principal")).toEqual(expectedLinks);
  });

  it("abre y cierra el menú móvil con el botón", () => {
    render(<SiteHeader />);
    expect(readLinks("Principal móvil")).toEqual([]);

    fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
    expect(readLinks("Principal móvil")).toEqual(expectedLinks);

    const closeButton = screen.getByRole("button", { name: "Cerrar menú" });
    expect(closeButton.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(closeButton);
    expect(readLinks("Principal móvil")).toEqual([]);
  });

  it("cierra el menú móvil con Escape y devuelve el foco al botón", () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }));

    const navigation = screen.getByRole("navigation", {
      name: "Principal móvil",
    });
    const firstLink = within(navigation).getByRole("link", { name: "Inicio" });
    firstLink.focus();
    fireEvent.keyDown(firstLink, { key: "Escape" });

    expect(readLinks("Principal móvil")).toEqual([]);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Abrir menú" }),
    );
  });

  it("cierra el menú móvil al elegir un enlace", () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }));

    const navigation = screen.getByRole("navigation", {
      name: "Principal móvil",
    });
    const homeLink = within(navigation).getByRole("link", { name: "Inicio" });
    // Evita que jsdom intente navegar; solo se comprueba el cierre del menú.
    homeLink.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(homeLink);

    expect(readLinks("Principal móvil")).toEqual([]);
  });
});
