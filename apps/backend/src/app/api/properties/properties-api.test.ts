import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as getProperty } from "@/app/api/properties/[id]/route";
import { GET as listProperties } from "@/app/api/properties/route";
import {
  getPublishedProperty,
  listPublishedProperties,
} from "@/services/property-service";
import type { PropertyDetail } from "@portal/shared/types/property";

vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("@/services/property-service");

const propertyId = "5eed0000-0000-4000-8000-000000000001";

function requestProperty(id: string) {
  return getProperty(new Request(`http://localhost/api/properties/${id}`), {
    params: Promise.resolve({ id }),
  });
}

function requestProperties(queryString = "") {
  return listProperties(
    new Request(`http://localhost/api/properties${queryString}`),
  );
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("GET /api/properties", () => {
  it("devuelve las propiedades publicadas", async () => {
    vi.mocked(listPublishedProperties).mockResolvedValue([]);

    const response = await requestProperties();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [] });
  });

  it("interpreta los parámetros de consulta", async () => {
    vi.mocked(listPublishedProperties).mockResolvedValue([]);

    await requestProperties("?operation=RENT&featured=true&limit=3");

    expect(listPublishedProperties).toHaveBeenCalledWith({
      operation: "RENT",
      featured: true,
      limit: 3,
    });
  });

  it("recorta la búsqueda e ignora la vacía", async () => {
    vi.mocked(listPublishedProperties).mockResolvedValue([]);

    await requestProperties("?search=%20Miraflores%20");
    await requestProperties("?search=%20");

    expect(listPublishedProperties).toHaveBeenNthCalledWith(1, {
      search: "Miraflores",
    });
    expect(listPublishedProperties).toHaveBeenNthCalledWith(2, {
      search: undefined,
    });
  });

  it("convierte los filtros numéricos e ignora los vacíos", async () => {
    vi.mocked(listPublishedProperties).mockResolvedValue([]);

    await requestProperties(
      "?operation=&type=HOUSE,APARTMENT&minPrice=&maxPrice=250000.5&bedrooms=3&minUsableArea=80&district=jesus-maria&sort=price-asc",
    );

    expect(listPublishedProperties).toHaveBeenCalledWith({
      type: ["HOUSE", "APARTMENT"],
      maxPrice: 250000.5,
      bedrooms: 3,
      minUsableArea: 80,
      district: "jesus-maria",
      sort: "price-asc",
    });
  });

  it.each(["type=HOUSE,CASTILLO", "minPrice=-1", "maxPrice=abc", "bedrooms=1.5", "sort=precio"])(
    "rechaza el filtro inválido %s",
    async (queryString) => {
      const response = await requestProperties(`?${queryString}`);

      expect(response.status).toBe(400);
    },
  );

  it("rechaza una búsqueda demasiado larga", async () => {
    const response = await requestProperties(`?search=${"a".repeat(101)}`);

    expect(response.status).toBe(400);
  });

  it("responde 400 e indica los parámetros inválidos", async () => {
    const response = await requestProperties("?operation=OTRA&limit=0");

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      message: "Parámetros no válidos: operation, limit",
      status: 400,
    });
    expect(listPublishedProperties).not.toHaveBeenCalled();
  });

  it("responde 500 sin exponer el error interno", async () => {
    const logError = vi.spyOn(console, "error").mockReturnValue(undefined);
    vi.mocked(listPublishedProperties).mockRejectedValue(
      new Error("detalle interno"),
    );

    const response = await requestProperties();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      message: "Ocurrió un error interno. Intenta nuevamente.",
      status: 500,
    });
    expect(logError).toHaveBeenCalledOnce();
  });
});

describe("GET /api/properties/{id}", () => {
  it("devuelve la propiedad solicitada", async () => {
    const property = { id: propertyId, title: "Casa" } as PropertyDetail;
    vi.mocked(getPublishedProperty).mockResolvedValue(property);

    const response = await requestProperty(propertyId);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: property });
    expect(getPublishedProperty).toHaveBeenCalledWith(propertyId);
  });

  it("responde 404 cuando no existe o no está publicada", async () => {
    vi.mocked(getPublishedProperty).mockResolvedValue(null);

    const response = await requestProperty(propertyId);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      message: "Propiedad no encontrada",
      status: 404,
    });
  });

  it("responde 400 con un ID inválido sin consultar el servicio", async () => {
    const response = await requestProperty("no-es-un-id");

    expect(response.status).toBe(400);
    expect(getPublishedProperty).not.toHaveBeenCalled();
  });
});
