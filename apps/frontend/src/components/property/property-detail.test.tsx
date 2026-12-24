import type { PropertyDetail as PropertyDetailData } from "@portal/shared/types/property";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PropertyDetail } from "@/components/property/property-detail";

const apartment: PropertyDetailData = {
  id: "5eed0000-0000-4000-8000-000000000001",
  title: "Departamento en Miraflores",
  description: "Vista al mar.",
  operation: "RENT",
  type: "APARTMENT",
  price: 1850,
  currency: "USD",
  usableArea: 142,
  totalArea: 155.5,
  bedrooms: 3,
  bathrooms: 2,
  parkingSpaces: 0,
  ageInYears: 1,
  address: "Malecón Cisneros 1200",
  district: "Miraflores",
  province: "Lima",
  department: "Lima",
  isFeatured: true,
  features: ["Ascensor", "Terraza"],
  images: [
    { id: "1", url: "https://res.cloudinary.com/demo/a.jpg", isPrimary: false },
    { id: "2", url: "https://res.cloudinary.com/demo/b.jpg", isPrimary: true },
  ],
  createdAt: "2026-12-20T15:00:00.000Z",
  updatedAt: "2026-12-20T15:00:00.000Z",
};

function readFacts() {
  const values = screen.getAllByRole("definition");
  return Object.fromEntries(
    screen
      .getAllByRole("term")
      .map((term, index) => [term.textContent, values[index].textContent]),
  );
}

describe("PropertyDetail", () => {
  it("muestra la información completa", () => {
    render(<PropertyDetail property={apartment} />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Departamento en Miraflores",
    );
    expect(screen.getByText(/1,850 al mes/)).toBeDefined();
    expect(screen.getByText("Vista al mar.")).toBeDefined();
    expect(screen.getByText(/Malecón Cisneros 1200/)).toBeDefined();
    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent),
    ).toEqual(["Ascensor", "Terraza"]);
    expect(readFacts()).toEqual({
      Operación: "En arriendo",
      Tipo: "Departamento",
      "Superficie útil": "142 m²",
      "Superficie total": "155.5 m²",
      Dormitorios: "3",
      Baños: "2",
      Estacionamientos: "0",
      Antigüedad: "1 año",
    });
    expect(
      screen
        .getByRole("img", { name: "Foto 2 de Departamento en Miraflores" })
        .getAttribute("src"),
    ).toContain("b.jpg");
  });

  it("omite los datos que no corresponden", () => {
    render(
      <PropertyDetail
        property={{
          ...apartment,
          type: "LAND",
          operation: "SALE",
          usableArea: null,
          bedrooms: null,
          bathrooms: null,
          parkingSpaces: null,
          ageInYears: null,
          features: [],
          images: [],
        }}
      />,
    );

    expect(Object.keys(readFacts())).toEqual([
      "Operación",
      "Tipo",
      "Superficie total",
    ]);
    expect(screen.queryByText("Características")).toBeNull();
    expect(screen.getByText("Sin fotos")).toBeDefined();
  });
});
