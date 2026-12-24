import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PropertyMap } from "@/components/property/property-map";
import { drawAreaMap, locateAddress } from "@/lib/google-maps-client";

vi.mock("@/lib/google-maps-client", () => ({
  locateAddress: vi.fn(),
  drawAreaMap: vi.fn(),
}));

const fullAddress = "Av. Cayma 500, Cayma, Arequipa, Arequipa, Perú";
const location = { lat: () => -16.38, lng: () => -71.55 } as google.maps.LatLng;

let notifyVisibility: (isIntersecting: boolean) => void;

function renderMap() {
  render(<PropertyMap fullAddress={fullAddress} />);
}

async function scrollToMap() {
  await act(async () => notifyVisibility(true));
}

beforeEach(() => {
  vi.stubEnv("GOOGLE_MAPS_API_KEY", "clave-de-prueba");
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        notifyVisibility = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.mocked(locateAddress).mockReset().mockResolvedValue(location);
  vi.mocked(drawAreaMap).mockReset().mockResolvedValue();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("PropertyMap", () => {
  it("ubica la dirección recién cuando el mapa está por verse", async () => {
    renderMap();
    await act(async () => notifyVisibility(false));
    expect(locateAddress).not.toHaveBeenCalled();
    expect(screen.getByText("Cargando el mapa…")).toBeDefined();

    await scrollToMap();

    expect(locateAddress).toHaveBeenCalledExactlyOnceWith(
      "clave-de-prueba",
      fullAddress,
    );
    expect(drawAreaMap).toHaveBeenCalledExactlyOnceWith(
      screen.getByRole("group", { name: `Mapa de ${fullAddress}` }),
      location,
    );
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("avisa cuando Google no encuentra la dirección", async () => {
    vi.mocked(locateAddress).mockResolvedValue(null);
    renderMap();
    await scrollToMap();

    expect(screen.getByRole("status").textContent).toBe(
      "No pudimos ubicar esta dirección en el mapa.",
    );
    expect(drawAreaMap).not.toHaveBeenCalled();
  });

  it("avisa cuando Google Maps falla", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(locateAddress).mockRejectedValue(new Error("Cuota agotada"));
    renderMap();
    await scrollToMap();

    expect(screen.getByRole("status").textContent).toBe(
      "El mapa no está disponible por el momento.",
    );
  });

  it("avisa y conserva el enlace a Google Maps cuando falta la clave", () => {
    vi.stubEnv("GOOGLE_MAPS_API_KEY", "");
    renderMap();

    expect(
      screen.getByText("El mapa no está disponible por el momento."),
    ).toBeDefined();
    expect(screen.queryByRole("group")).toBeNull();
    expect(
      screen
        .getByRole("link", { name: /Abrir en Google Maps/ })
        .getAttribute("href"),
    ).toContain("https://www.google.com/maps/search/");
  });
});
