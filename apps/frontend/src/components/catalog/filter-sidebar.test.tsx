import type { PropertyFilters } from "@portal/shared/schemas/property-list-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CatalogSearchForm } from "@/components/catalog/catalog-search-form";
import { FilterSidebar } from "@/components/catalog/filter-sidebar";
import { SortSelect } from "@/components/catalog/sort-select";
import { usePropertyFilterForm } from "@/hooks/use-property-filter-form";

const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));

function TestCatalog({ filters }: { filters: PropertyFilters }) {
  const form = usePropertyFilterForm(filters);
  return (
    <>
      <CatalogSearchForm form={form} />
      <FilterSidebar form={form}>
        <SortSelect value={form.values.sort} onChange={form.changeSort} />
      </FilterSidebar>
    </>
  );
}

function getGroup(name: string) {
  return within(screen.getByRole("group", { name }));
}

function changeField(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function getSortSelect() {
  return screen.getByRole<HTMLSelectElement>("combobox", {
    name: "Ordenar por",
  });
}

function submitFilters() {
  fireEvent.click(screen.getByRole("button", { name: "Aplicar filtros" }));
}

function expectNavigation(url: string) {
  expect(router.push).toHaveBeenCalledExactlyOnceWith(url, { scroll: false });
}

beforeEach(() => {
  router.push.mockReset();
});

describe("filtros del catálogo", () => {
  it("agrega un segundo tipo de propiedad al marcar su casilla", () => {
    render(<TestCatalog filters={{ operation: "SALE", type: ["LAND"] }} />);

    fireEvent.click(
      getGroup("Tipo de propiedad").getByRole("checkbox", { name: "Casa" }),
    );

    expectNavigation("/properties?operation=SALE&type=HOUSE%2CLAND");
  });

  it("quita el filtro al desmarcar el único tipo", () => {
    render(<TestCatalog filters={{ type: ["HOUSE"] }} />);

    fireEvent.click(screen.getByRole("checkbox", { name: "Casa" }));

    expectNavigation("/properties");
  });

  it("aplica al elegir una sola opción y conserva los textos pendientes", () => {
    render(<TestCatalog filters={{ bedrooms: 2 }} />);
    changeField("Distrito", "Cayma");
    expect(router.push).not.toHaveBeenCalled();

    fireEvent.click(getGroup("Dormitorios").getByRole("radio", { name: "3+" }));

    expectNavigation("/properties?bedrooms=3&district=Cayma");
  });

  it("aplica el departamento elegido en la lista", () => {
    render(<TestCatalog filters={{}} />);

    fireEvent.change(screen.getByRole("combobox", { name: "Departamento" }), {
      target: { value: "Arequipa" },
    });

    expectNavigation("/properties?department=Arequipa");
  });

  it("no aplica un rango de precio invertido", () => {
    render(<TestCatalog filters={{ maxPrice: 900 }} />);

    changeField("Mínimo", "1000");
    submitFilters();

    expect(screen.getByRole("alert").textContent).toBe(
      "El precio mínimo no puede ser mayor que el máximo.",
    );
    expect(router.push).not.toHaveBeenCalled();

    changeField("Mínimo", "900");
    submitFilters();

    expect(screen.queryByRole("alert")).toBeNull();
    expectNavigation("/properties?minPrice=900&maxPrice=900");
  });

  it("ordena sin contar el orden como filtro y lo conserva al limpiar", () => {
    const { rerender } = render(<TestCatalog filters={{ type: ["LAND"] }} />);
    expect(getSortSelect().value).toBe("newest");

    fireEvent.change(getSortSelect(), { target: { value: "price-asc" } });
    expectNavigation("/properties?type=LAND&sort=price-asc");

    rerender(<TestCatalog filters={{ type: ["LAND"], sort: "price-asc" }} />);
    expect(getSortSelect().value).toBe("price-asc");
    expect(
      screen.getByRole("button", { name: "Ocultar filtros (1)" }),
    ).toBeDefined();
    expect(
      screen.getByRole("link", { name: "Limpiar todo" }).getAttribute("href"),
    ).toBe("/properties?sort=price-asc");

    router.push.mockReset();
    fireEvent.change(getSortSelect(), { target: { value: "newest" } });
    expectNavigation("/properties?type=LAND");
  });

  it("ordena aunque haya un rango de precio sin corregir", () => {
    render(<TestCatalog filters={{ maxPrice: 900 }} />);
    changeField("Mínimo", "1000");

    fireEvent.change(getSortSelect(), { target: { value: "area-desc" } });

    expectNavigation("/properties?maxPrice=900&sort=area-desc");
  });

  it("adopta los filtros nuevos de la URL sin perder el foco", () => {
    const { rerender } = render(
      <TestCatalog filters={{ search: "Miraflores", bedrooms: 8 }} />,
    );
    const searchInput = screen.getByLabelText<HTMLInputElement>(
      "Ubicación o palabra clave",
    );
    expect(
      getGroup("Dormitorios").getByRole<HTMLInputElement>("radio", {
        name: "8+",
      }).checked,
    ).toBe(true);
    searchInput.focus();
    changeField("Ubicación o palabra clave", "Barranco");

    rerender(<TestCatalog filters={{ search: "Cayma" }} />);

    expect(searchInput.value).toBe("Cayma");
    expect(
      getGroup("Dormitorios").getByRole<HTMLInputElement>("radio", {
        name: "Todos",
      }).checked,
    ).toBe(true);
    expect(document.activeElement).toBe(searchInput);
  });

  it("muestra y oculta el panel, e indica los filtros activos", () => {
    render(<TestCatalog filters={{ type: ["LAND"], bedrooms: 1 }} />);
    // jsdom no aplica los estilos por ancho: están los botones de ambos tamaños.
    const smallScreenToggle = screen.getByRole("button", {
      name: "Mostrar filtros (2)",
    });
    const desktopToggle = screen.getByRole("button", {
      name: "Ocultar filtros (2)",
    });

    fireEvent.click(smallScreenToggle);
    expect(smallScreenToggle.getAttribute("aria-expanded")).toBe("true");
    submitFilters();
    expect(smallScreenToggle.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(desktopToggle);
    expect(desktopToggle.getAttribute("aria-expanded")).toBe("false");
    expect(
      screen.getByRole("link", { name: "Limpiar todo" }).getAttribute("href"),
    ).toBe("/properties");
  });

  it("usa identificadores únicos si hay dos catálogos en el documento", () => {
    const { container } = render(
      <>
        <TestCatalog filters={{}} />
        <TestCatalog filters={{}} />
      </>,
    );
    const identifiers = [...container.querySelectorAll("[id]")].map(
      ({ id }) => id,
    );

    expect(new Set(identifiers).size).toBe(identifiers.length);
  });
});
