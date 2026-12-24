import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildFullAddress,
  buildMapSearchUrl,
  readGoogleMapsApiKey,
} from "@/lib/google-maps";

const fullAddress = "Av. José Larco 345, Miraflores, Lima, Lima, Perú";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("buildFullAddress", () => {
  it("une la dirección, el distrito, la provincia, el departamento y el país", () => {
    expect(
      buildFullAddress({
        address: "Av. José Larco 345",
        district: "Miraflores",
        province: "Lima",
        department: "Lima",
      }),
    ).toBe(fullAddress);
  });
});

describe("readGoogleMapsApiKey", () => {
  it.each([
    ["clave-de-prueba", "clave-de-prueba"],
    ["", null],
    ["  ", null],
  ])("con %j devuelve %j", (value, expectedKey) => {
    vi.stubEnv("GOOGLE_MAPS_API_KEY", value);

    expect(readGoogleMapsApiKey()).toBe(expectedKey);
  });
});

describe("buildMapSearchUrl", () => {
  it("conserva los caracteres especiales de la dirección", () => {
    const address = "Calle Ñandú #5 & Mz. B, Lima, Perú";

    expect(
      new URL(buildMapSearchUrl(address)).searchParams.get("query"),
    ).toBe(address);
  });
});
