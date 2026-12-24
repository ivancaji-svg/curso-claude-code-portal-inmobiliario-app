import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PropertyTypeLinks } from "@/components/landing/property-type-links";

describe("PropertyTypeLinks", () => {
  it("lleva al catálogo filtrado por cada tipo", () => {
    render(<PropertyTypeLinks />);

    const section = screen.getByRole("region", {
      name: "Explora por tipo de propiedad",
    });
    expect(
      within(section)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      "/properties?type=HOUSE",
      "/properties?type=APARTMENT",
      "/properties?type=OFFICE",
      "/properties?type=LAND",
    ]);
    expect(
      within(section).getByRole("link", { name: /Casas/ }),
    ).toBeDefined();
  });
});
