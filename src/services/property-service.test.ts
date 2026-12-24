// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  findPublishedProperties,
  findPublishedPropertyById,
} from "@/repositories/property-repository";
import {
  getPublishedProperty,
  listPublishedProperties,
} from "@/services/property-service";

vi.mock("@/repositories/property-repository");

const commonFields = {
  id: "5eed0000-0000-4000-8000-000000000001",
  title: "Casa",
  operation: "SALE" as const,
  type: "HOUSE" as const,
  price: 100000,
  currency: "USD" as const,
  usableArea: 100,
  totalArea: 120,
  bedrooms: 3,
  bathrooms: 2,
  district: "Miraflores",
  province: "Lima",
  department: "Lima",
  isFeatured: false,
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("listPublishedProperties", () => {
  it("resume la imagen principal y usa null cuando no hay imágenes", async () => {
    vi.mocked(findPublishedProperties).mockResolvedValue([
      { ...commonFields, images: [{ url: "https://imagenes.example/1" }] },
      { ...commonFields, images: [] },
    ]);

    expect(await listPublishedProperties()).toEqual([
      { ...commonFields, primaryImageUrl: "https://imagenes.example/1" },
      { ...commonFields, primaryImageUrl: null },
    ]);
  });
});

describe("getPublishedProperty", () => {
  it("devuelve null cuando no se encuentra", async () => {
    vi.mocked(findPublishedPropertyById).mockResolvedValue(undefined);

    expect(await getPublishedProperty(commonFields.id)).toBeNull();
  });

  it("ordena las características y convierte las fechas", async () => {
    const detailFields = {
      ...commonFields,
      description: "Descripción",
      parkingSpaces: 1,
      ageInYears: 5,
      address: "Av. José Larco 345",
      images: [],
    };
    vi.mocked(findPublishedPropertyById).mockResolvedValue({
      ...detailFields,
      createdAt: new Date("2026-12-01T10:00:00Z"),
      updatedAt: new Date("2026-12-02T10:00:00Z"),
      propertyFeatures: [
        { feature: { name: "Terraza" } },
        { feature: { name: "Ascensor" } },
      ],
    });

    expect(await getPublishedProperty(commonFields.id)).toEqual({
      ...detailFields,
      features: ["Ascensor", "Terraza"],
      createdAt: "2026-12-01T10:00:00.000Z",
      updatedAt: "2026-12-02T10:00:00.000Z",
    });
  });
});
