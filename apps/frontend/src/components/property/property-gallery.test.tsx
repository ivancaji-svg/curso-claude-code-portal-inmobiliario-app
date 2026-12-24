import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PropertyGallery } from "@/components/property/property-gallery";

const images = ["a", "b", "c", "d"].map((name) => ({
  id: name,
  url: `https://res.cloudinary.com/demo/${name}.jpg`,
  isPrimary: name === "b",
}));

function renderGallery(imageCount = images.length) {
  render(
    <PropertyGallery
      images={images.slice(0, imageCount)}
      propertyTitle="Casa en Cayma"
    />,
  );
}

/** Comprueba la foto visible, el contador y la miniatura marcada. */
function expectCurrentImage(position: number, fileName: string) {
  // Solo la foto visible tiene texto alternativo accesible.
  const image = screen.getByRole("img");
  expect(image.getAttribute("src")).toContain(fileName);
  expect(image.getAttribute("alt")).toBe(`Foto ${position} de Casa en Cayma`);
  expect(screen.getByText(`Foto ${position} de 4`)).toBeDefined();
  expect(
    within(screen.getByRole("group", { name: "Miniaturas" }))
      .getAllByRole("button", { current: true })
      .map((thumbnail) => thumbnail.getAttribute("aria-label")),
  ).toEqual([`Ver foto ${position}`]);
}

function clickButton(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function swipe(horizontalDistance: number, verticalDistance = 0) {
  const image = screen.getByRole("img");
  fireEvent.touchStart(image, { touches: [{ clientX: 200, clientY: 200 }] });
  fireEvent.touchEnd(image, {
    changedTouches: [
      { clientX: 200 + horizontalDistance, clientY: 200 + verticalDistance },
    ],
  });
}

describe("PropertyGallery", () => {
  it("empieza en la foto principal y avanza en círculo", () => {
    renderGallery();
    expectCurrentImage(2, "b.jpg");

    clickButton("Foto anterior");
    expectCurrentImage(1, "a.jpg");
    clickButton("Foto anterior");
    expectCurrentImage(4, "d.jpg");
    clickButton("Foto siguiente");
    expectCurrentImage(1, "a.jpg");
  });

  it("muestra la foto de la miniatura elegida", () => {
    renderGallery();

    clickButton("Ver foto 4");

    expectCurrentImage(4, "d.jpg");
  });

  it("cambia de foto al deslizar en horizontal", () => {
    renderGallery();

    swipe(-120);
    expectCurrentImage(3, "c.jpg");
    swipe(120);
    expectCurrentImage(2, "b.jpg");
    swipe(-20);
    swipe(-80, 200);
    expectCurrentImage(2, "b.jpg");
  });

  it("no muestra controles con una sola foto", () => {
    renderGallery(1);

    expect(
      screen.getByRole("img", { name: "Foto de Casa en Cayma" }),
    ).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("muestra un reemplazo sin fotos", () => {
    renderGallery(0);

    expect(screen.getByText("Sin fotos")).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
