import type { PropertySummary } from "@portal/shared/types/property";
import { fireEvent, render, screen } from "@testing-library/react";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PropertiesPage from "@/app/properties/page";

const navigation = vi.hoisted(() => ({ queryString: "" }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(navigation.queryString),
}));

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

function renderCatalog(queryString = "") {
  navigation.queryString = queryString;
  render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <PropertiesPage />
    </SWRConfig>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json({ data: [property] }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PropertiesPage", () => {
  it("muestra las propiedades que devuelve la API", async () => {
    renderCatalog();
    expect(screen.getByRole("status").textContent).toBe(
      "Cargando propiedades…",
    );

    expect(
      await screen.findByRole("link", { name: "Casa en Cayma" }),
    ).toBeDefined();
    expect(screen.getByText("1 propiedad disponible")).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 1, name: "Propiedades" }),
    ).toBeDefined();
    expect(fetchMock).toHaveBeenCalledWith("/api/properties");
  });

  it.each([
    ["SALE", "Propiedades en venta"],
    ["RENT", "Propiedades en arriendo"],
  ])("respeta la operación %s de la URL", async (operation, title) => {
    renderCatalog(`operation=${operation}`);

    expect(
      await screen.findByRole("heading", { level: 1, name: title }),
    ).toBeDefined();
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/properties?operation=${operation}`,
    );
  });

  it("ignora una operación desconocida", async () => {
    renderCatalog("operation=OTRA");

    await screen.findByRole("link", { name: "Casa en Cayma" });
    expect(fetchMock).toHaveBeenCalledWith("/api/properties");
  });

  it("envía la búsqueda de la URL y la muestra en el formulario", async () => {
    renderCatalog("operation=SALE&search=%20Jes%C3%BAs%20Mar%C3%ADa%20");

    expect(
      await screen.findByText("1 propiedad disponible para “Jesús María”"),
    ).toBeDefined();
    const [path] = fetchMock.mock.calls[0];
    expect(
      Object.fromEntries(new URL(path, "http://localhost").searchParams),
    ).toEqual({ search: "Jesús María", operation: "SALE" });
    expect(
      screen.getByLabelText<HTMLInputElement>("Ubicación o palabra clave")
        .value,
    ).toBe("Jesús María");
    expect(
      screen.getByRole<HTMLInputElement>("radio", { name: "Comprar" }).checked,
    ).toBe(true);
  });

  it("envía a la API los filtros combinados de la URL", async () => {
    renderCatalog("type=HOUSE,LAND&minPrice=100000&bedrooms=3&bathrooms=x");

    await screen.findByRole("link", { name: "Casa en Cayma" });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/properties?type=HOUSE%2CLAND&minPrice=100000&bedrooms=3",
    );
  });

  it("ignora los parámetros vacíos del formulario", async () => {
    renderCatalog("operation=&search=");

    await screen.findByRole("link", { name: "Casa en Cayma" });
    expect(fetchMock).toHaveBeenCalledWith("/api/properties");
  });

  it("indica qué búsqueda no tuvo resultados", async () => {
    fetchMock.mockImplementation(async () => Response.json({ data: [] }));
    renderCatalog("search=inexistente&bedrooms=3");

    expect(
      await screen.findByText(
        "No encontramos propiedades para “inexistente” con esos filtros. Prueba con otros criterios.",
      ),
    ).toBeDefined();
  });

  it("envía el orden a la API sin tratarlo como un filtro", async () => {
    fetchMock.mockImplementation(async () => Response.json({ data: [] }));
    renderCatalog("sort=price-desc");

    expect(
      await screen.findByText("No hay propiedades disponibles por el momento."),
    ).toBeDefined();
    expect(fetchMock).toHaveBeenCalledWith("/api/properties?sort=price-desc");
  });

  it("informa cuando no hay propiedades", async () => {
    fetchMock.mockImplementation(async () => Response.json({ data: [] }));
    renderCatalog();

    expect(
      await screen.findByText("No hay propiedades disponibles por el momento."),
    ).toBeDefined();
  });

  it("permite reintentar cuando falla la carga", async () => {
    fetchMock.mockImplementationOnce(async () =>
      Response.json({ message: "Error", status: 500 }, { status: 500 }),
    );
    renderCatalog();

    fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));

    expect(
      await screen.findByRole("link", { name: "Casa en Cayma" }),
    ).toBeDefined();
  });
});
