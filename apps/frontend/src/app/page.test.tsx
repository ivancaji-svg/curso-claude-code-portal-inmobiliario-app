import { fireEvent, render, screen, within } from "@testing-library/react";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import type { PropertySummary } from "@portal/shared/types/property";

const property: PropertySummary = {
  id: "5eed0000-0000-4000-8000-000000000001",
  title: "Casa en Cayma",
  operation: "SALE",
  type: "HOUSE",
  price: 275000,
  currency: "USD",
  usableArea: 240,
  totalArea: 280,
  bedrooms: 4,
  bathrooms: 3,
  district: "Cayma",
  province: "Arequipa",
  department: "Arequipa",
  isFeatured: true,
  primaryImageUrl: null,
};

const fetchMock = vi.fn<(path: string) => Promise<Response>>();

function renderHomePage() {
  render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <HomePage />
    </SWRConfig>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HomePage", () => {
  it("muestra el buscador dirigido al catálogo", () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    renderHomePage();

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const searchForm = screen.getByRole("search");
    expect(searchForm.getAttribute("action")).toBe("/properties");
    expect(
      within(searchForm)
        .getByLabelText("Ubicación o palabra clave")
        .getAttribute("name"),
    ).toBe("search");
    expect(
      within(searchForm).getByLabelText("Quiero").getAttribute("name"),
    ).toBe("operation");
  });

  it("pide y muestra las propiedades de cada sección", async () => {
    fetchMock.mockImplementation(async () =>
      Response.json({ data: [property] }),
    );
    renderHomePage();

    for (const name of ["Propiedades destacadas", "Comprar", "Arrendar"]) {
      const link = await within(
        screen.getByRole("region", { name }),
      ).findByRole("link", { name: /Casa en Cayma/ });
      expect(link.getAttribute("href")).toBe(`/properties/${property.id}`);
    }
    expect(fetchMock.mock.calls.map(([path]) => path).sort()).toEqual([
      "/api/properties?featured=true&limit=6",
      "/api/properties?operation=RENT&limit=3",
      "/api/properties?operation=SALE&limit=3",
    ]);
  });

  it("permite reintentar cuando falla la carga", async () => {
    fetchMock.mockImplementation(async () =>
      Response.json({ message: "Error", status: 500 }, { status: 500 }),
    );
    renderHomePage();
    const section = screen.getByRole("region", { name: "Comprar" });
    const retryButton = await within(section).findByRole("button", {
      name: "Reintentar",
    });

    fetchMock.mockImplementation(async () =>
      Response.json({ data: [property] }),
    );
    fireEvent.click(retryButton);

    expect(await within(section).findByText("Casa en Cayma")).toBeDefined();
  });

  it("informa cuando una sección no tiene propiedades", async () => {
    fetchMock.mockImplementation(async () => Response.json({ data: [] }));
    renderHomePage();

    expect(
      await screen.findAllByText(
        "Aún no hay propiedades disponibles en esta sección.",
      ),
    ).toHaveLength(3);
  });
});
