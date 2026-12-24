import type { PropertySummary } from "@portal/shared/types/property";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PropertyGrid } from "@/components/property/property-grid";

const apartment: PropertySummary = {
  id: "5eed0000-0000-4000-8000-000000000001",
  title: "Departamento con terraza",
  operation: "RENT",
  type: "APARTMENT",
  price: 850,
  currency: "USD",
  usableArea: 52,
  totalArea: 60,
  bedrooms: 1,
  bathrooms: 2,
  district: "Miraflores",
  province: "Lima",
  department: "Lima",
  isFeatured: false,
  primaryImageUrl: "https://res.cloudinary.com/prueba/image/upload/sala.jpg",
};

const land: PropertySummary = {
  ...apartment,
  id: "5eed0000-0000-4000-8000-000000000002",
  title: "Terreno en Lurín",
  operation: "SALE",
  type: "LAND",
  usableArea: null,
  totalArea: 1500,
  bedrooms: null,
  bathrooms: null,
  primaryImageUrl: null,
};

describe("PropertyGrid", () => {
  it("muestra la información principal de cada propiedad", () => {
    render(<PropertyGrid properties={[apartment, land]} />);
    const [apartmentCard, landCard] = screen.getAllByRole("article");

    for (const text of [
      "En arriendo",
      "Departamento",
      "Miraflores, Lima",
      /USD\s850 al mes/,
      "1 dormitorio",
      "2 baños",
      "52 m² útiles",
    ]) {
      expect(within(apartmentCard).getByText(text)).toBeDefined();
    }
    expect(
      within(apartmentCard)
        .getByRole("link", { name: "Departamento con terraza" })
        .getAttribute("href"),
    ).toBe(`/properties/${apartment.id}`);
    expect(
      within(apartmentCard).getByAltText("Foto de Departamento con terraza"),
    ).toBeDefined();

    expect(within(landCard).getByText("En venta")).toBeDefined();
    expect(within(landCard).getByText("1,500 m² totales")).toBeDefined();
  });

  it("muestra un reemplazo cuando no hay imagen", () => {
    render(<PropertyGrid properties={[land]} />);

    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Sin fotos")).toBeDefined();
  });
});
