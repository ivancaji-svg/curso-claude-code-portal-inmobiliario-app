import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchPropertyDetail } from "@/lib/property-api";

const fetchMock = vi.fn<(url: string) => Promise<Response>>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("BACKEND_URL", "http://backend.test");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("fetchPropertyDetail", () => {
  it("consulta la API REST del backend y devuelve los datos", async () => {
    fetchMock.mockResolvedValue(Response.json({ data: { title: "Casa" } }));

    expect(await fetchPropertyDetail("../a?b")).toEqual({ title: "Casa" });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/api/properties/..%2Fa%3Fb",
    );
  });

  it.each([400, 404])("devuelve null si la API responde %i", async (status) => {
    fetchMock.mockResolvedValue(Response.json({}, { status }));

    expect(await fetchPropertyDetail("inexistente")).toBeNull();
  });

  it("no confunde un fallo del backend con una propiedad inexistente", async () => {
    fetchMock.mockResolvedValue(Response.json({}, { status: 500 }));

    await expect(fetchPropertyDetail("id")).rejects.toThrow("500");
  });
});
